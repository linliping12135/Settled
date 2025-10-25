const express = require('express');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// 获取用户的所有决策
router.get('/', authenticateToken, (req, res) => {
  const { status, category } = req.query;
  let query = 'SELECT * FROM decisions WHERE user_id = ?';
  const params = [req.user.userId];

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  query += ' ORDER BY created_at DESC';

  db.all(query, params, (err, decisions) => {
    if (err) {
      console.error('获取决策列表错误:', err);
      return res.status(500).json({ message: '获取决策列表失败' });
    }

    // 为每个决策获取选项
    const decisionsWithOptions = decisions.map(decision => {
      return new Promise((resolve, reject) => {
        db.all('SELECT * FROM options WHERE decision_id = ?', [decision.id], (err, options) => {
          if (err) reject(err);
          else resolve({ ...decision, options });
        });
      });
    });

    Promise.all(decisionsWithOptions)
      .then(results => res.json(results))
      .catch(error => {
        console.error('获取选项错误:', error);
        res.status(500).json({ message: '获取决策详情失败' });
      });
  });
});

// 创建新决策
router.post('/', authenticateToken, (req, res) => {
  const { title, description, category, priority, options } = req.body;

  db.run(
    'INSERT INTO decisions (user_id, title, description, category, priority) VALUES (?, ?, ?, ?, ?)',
    [req.user.userId, title, description, category, priority || 1],
    function(err) {
      if (err) {
        console.error('创建决策错误:', err);
        return res.status(500).json({ message: '创建决策失败' });
      }

      const decisionId = this.lastID;

      // 如果有选项，插入选项
      if (options && options.length > 0) {
        const optionPromises = options.map(option => {
          return new Promise((resolve, reject) => {
            db.run(
              'INSERT INTO options (decision_id, title, description, pros, cons) VALUES (?, ?, ?, ?, ?)',
              [decisionId, option.title, option.description, option.pros, option.cons],
              function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
              }
            );
          });
        });

        Promise.all(optionPromises)
          .then(() => {
            // 记录决策历史
            db.run(
              'INSERT INTO decision_history (decision_id, action, details) VALUES (?, ?, ?)',
              [decisionId, 'created', '决策已创建']
            );

            res.status(201).json({
              message: '决策创建成功',
              decisionId
            });
          })
          .catch(error => {
            console.error('创建选项错误:', error);
            res.status(500).json({ message: '创建选项失败' });
          });
      } else {
        res.status(201).json({
          message: '决策创建成功',
          decisionId
        });
      }
    }
  );
});

// 获取单个决策详情
router.get('/:id', authenticateToken, (req, res) => {
  const decisionId = req.params.id;

  db.get(
    'SELECT * FROM decisions WHERE id = ? AND user_id = ?',
    [decisionId, req.user.userId],
    (err, decision) => {
      if (err) {
        console.error('获取决策错误:', err);
        return res.status(500).json({ message: '获取决策失败' });
      }

      if (!decision) {
        return res.status(404).json({ message: '决策不存在' });
      }

      // 获取选项
      db.all('SELECT * FROM options WHERE decision_id = ?', [decisionId], (err, options) => {
        if (err) {
          console.error('获取选项错误:', err);
          return res.status(500).json({ message: '获取选项失败' });
        }

        res.json({ ...decision, options });
      });
    }
  );
});

// 更新决策
router.put('/:id', authenticateToken, (req, res) => {
  const decisionId = req.params.id;
  const { title, description, category, priority, status } = req.body;

  const updateFields = [];
  const updateValues = [];

  if (title !== undefined) {
    updateFields.push('title = ?');
    updateValues.push(title);
  }
  if (description !== undefined) {
    updateFields.push('description = ?');
    updateValues.push(description);
  }
  if (category !== undefined) {
    updateFields.push('category = ?');
    updateValues.push(category);
  }
  if (priority !== undefined) {
    updateFields.push('priority = ?');
    updateValues.push(priority);
  }
  if (status !== undefined) {
    updateFields.push('status = ?');
    updateValues.push(status);
    if (status === 'decided') {
      updateFields.push('decided_at = CURRENT_TIMESTAMP');
    }
  }

  if (updateFields.length === 0) {
    return res.status(400).json({ message: '没有要更新的字段' });
  }

  updateValues.push(decisionId, req.user.userId);

  db.run(
    `UPDATE decisions SET ${updateFields.join(', ')} WHERE id = ? AND user_id = ?`,
    updateValues,
    function(err) {
      if (err) {
        console.error('更新决策错误:', err);
        return res.status(500).json({ message: '更新决策失败' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: '决策不存在或无权限' });
      }

      // 记录决策历史
      db.run(
        'INSERT INTO decision_history (decision_id, action, details) VALUES (?, ?, ?)',
        [decisionId, 'updated', '决策已更新']
      );

      res.json({ message: '决策更新成功' });
    }
  );
});

// 删除决策
router.delete('/:id', authenticateToken, (req, res) => {
  const decisionId = req.params.id;

  db.run(
    'DELETE FROM decisions WHERE id = ? AND user_id = ?',
    [decisionId, req.user.userId],
    function(err) {
      if (err) {
        console.error('删除决策错误:', err);
        return res.status(500).json({ message: '删除决策失败' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: '决策不存在或无权限' });
      }

      res.json({ message: '决策删除成功' });
    }
  );
});

// 选择选项
router.post('/:id/select-option', authenticateToken, (req, res) => {
  const decisionId = req.params.id;
  const { optionId } = req.body;

  // 首先取消所有选项的选择状态
  db.run('UPDATE options SET is_selected = FALSE WHERE decision_id = ?', [decisionId], (err) => {
    if (err) {
      console.error('取消选择错误:', err);
      return res.status(500).json({ message: '取消选择失败' });
    }

    // 选择新选项
    db.run(
      'UPDATE options SET is_selected = TRUE WHERE id = ? AND decision_id = ?',
      [optionId, decisionId],
      function(err) {
        if (err) {
          console.error('选择选项错误:', err);
          return res.status(500).json({ message: '选择选项失败' });
        }

        if (this.changes === 0) {
          return res.status(404).json({ message: '选项不存在' });
        }

        // 更新决策状态为已决定
        db.run(
          'UPDATE decisions SET status = ?, decided_at = CURRENT_TIMESTAMP WHERE id = ?',
          ['decided', decisionId]
        );

        // 记录决策历史
        db.run(
          'INSERT INTO decision_history (decision_id, action, details) VALUES (?, ?, ?)',
          [decisionId, 'decided', `选择了选项ID: ${optionId}`]
        );

        res.json({ message: '选项选择成功' });
      }
    );
  });
});

module.exports = router;
