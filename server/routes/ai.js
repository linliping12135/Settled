const express = require('express');
const axios = require('axios');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// AI建议生成
router.post('/suggest', authenticateToken, async (req, res) => {
  try {
    const { decisionId, context } = req.body;

    // 获取决策信息
    const decision = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM decisions WHERE id = ? AND user_id = ?',
        [decisionId, req.user.userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!decision) {
      return res.status(404).json({ message: '决策不存在' });
    }

    // 获取选项
    const options = await new Promise((resolve, reject) => {
      db.all('SELECT * FROM options WHERE decision_id = ?', [decisionId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // 获取用户历史偏好
    const preferences = await new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM user_preferences WHERE user_id = ? AND category = ?',
        [req.user.userId, decision.category],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    // 构建AI提示
    const prompt = buildAIPrompt(decision, options, preferences, context);

    // 调用AI服务（这里使用模拟响应，实际应该调用OpenAI API）
    const suggestion = await generateAISuggestion(prompt);

    res.json({
      suggestion,
      confidence: suggestion.confidence || 0.8,
      reasoning: suggestion.reasoning || '基于历史数据和决策模式分析'
    });
  } catch (error) {
    console.error('AI建议生成错误:', error);
    res.status(500).json({ message: 'AI建议生成失败' });
  }
});

// 快速决策建议
router.post('/quick-suggest', authenticateToken, async (req, res) => {
  try {
    const { question, category, options } = req.body;

    // 获取用户在该类别的历史偏好
    const preferences = await new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM user_preferences WHERE user_id = ? AND category = ?',
        [req.user.userId, category],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    // 构建快速建议提示
    const prompt = buildQuickSuggestionPrompt(question, options, preferences);

    // 生成建议
    const suggestion = await generateQuickSuggestion(prompt);

    res.json({
      suggestion,
      confidence: suggestion.confidence || 0.7,
      reasoning: suggestion.reasoning || '基于快速分析'
    });
  } catch (error) {
    console.error('快速建议生成错误:', error);
    res.status(500).json({ message: '快速建议生成失败' });
  }
});

// 学习用户偏好
router.post('/learn-preference', authenticateToken, (req, res) => {
  const { category, preferenceData } = req.body;

  db.run(
    'INSERT OR REPLACE INTO user_preferences (user_id, category, preference_data, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)',
    [req.user.userId, category, JSON.stringify(preferenceData)],
    function(err) {
      if (err) {
        console.error('学习偏好错误:', err);
        return res.status(500).json({ message: '学习偏好失败' });
      }

      res.json({ message: '偏好学习成功' });
    }
  );
});

// 构建AI提示
function buildAIPrompt(decision, options, preferences, context) {
  let prompt = `请为以下决策提供建议：

决策标题：${decision.title}
决策描述：${decision.description}
决策类别：${decision.category}

选项列表：`;
  
  options.forEach((option, index) => {
    prompt += `\n${index + 1}. ${option.title}`;
    if (option.description) prompt += ` - ${option.description}`;
    if (option.pros) prompt += `\n   优点：${option.pros}`;
    if (option.cons) prompt += `\n   缺点：${option.cons}`;
  });

  if (preferences.length > 0) {
    prompt += `\n\n用户历史偏好：`;
    preferences.forEach(pref => {
      prompt += `\n- ${pref.category}: ${pref.preference_data}`;
    });
  }

  if (context) {
    prompt += `\n\n额外上下文：${context}`;
  }

  prompt += `\n\n请提供：
1. 推荐选项（1-3个）
2. 推荐理由
3. 风险评估
4. 置信度（0-1）`;

  return prompt;
}

// 构建快速建议提示
function buildQuickSuggestionPrompt(question, options, preferences) {
  let prompt = `快速决策建议：

问题：${question}

选项：`;
  
  options.forEach((option, index) => {
    prompt += `\n${index + 1}. ${option}`;
  });

  if (preferences.length > 0) {
    prompt += `\n\n用户偏好：`;
    preferences.forEach(pref => {
      prompt += `\n- ${pref.preference_data}`;
    });
  }

  prompt += `\n\n请快速推荐最佳选项并说明理由。`;

  return prompt;
}

// 生成AI建议（模拟实现）
async function generateAISuggestion(prompt) {
  // 这里应该调用实际的AI API，比如OpenAI
  // 现在使用模拟响应
  return {
    recommendedOptions: [1, 2],
    reasoning: '基于历史数据和决策模式分析，推荐选项1和2，因为它们最符合您的偏好和当前情况。',
    riskAssessment: '风险较低，建议可以尝试。',
    confidence: 0.85
  };
}

// 生成快速建议（模拟实现）
async function generateQuickSuggestion(prompt) {
  // 这里应该调用实际的AI API
  // 现在使用模拟响应
  return {
    recommendedOption: 1,
    reasoning: '基于快速分析，选项1最符合您的需求。',
    confidence: 0.75
  };
}

module.exports = router;
