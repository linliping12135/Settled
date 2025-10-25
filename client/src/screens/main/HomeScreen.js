import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { decisionsAPI } from '../../services/api';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [recentDecisions, setRecentDecisions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRecentDecisions();
  }, []);

  const loadRecentDecisions = async () => {
    try {
      setLoading(true);
      const response = await decisionsAPI.getAll({ status: 'pending' });
      setRecentDecisions(response.data.slice(0, 3)); // 只显示最近3个
    } catch (error) {
      console.error('加载最近决策失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return '早上好';
    if (hour < 18) return '下午好';
    return '晚上好';
  };

  const getDecisionStatusText = (status) => {
    switch (status) {
      case 'pending': return '待决定';
      case 'decided': return '已决定';
      default: return '未知';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 1: return '#4CAF50'; // 低优先级 - 绿色
      case 2: return '#FF9800'; // 中优先级 - 橙色
      case 3: return '#F44336'; // 高优先级 - 红色
      default: return '#9E9E9E'; // 默认 - 灰色
    }
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadRecentDecisions} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>
          {getGreeting()}, {user?.username || '用户'}
        </Text>
        <Text style={styles.subtitle}>今天需要做什么决策？</Text>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.primaryButton]}
          onPress={() => navigation.navigate('CreateDecision')}
        >
          <Text style={styles.actionButtonText}>创建新决策</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={() => navigation.navigate('Quick')}
        >
          <Text style={styles.actionButtonText}>快速决策</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>最近的决策</Text>
        {recentDecisions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>还没有待决定的决策</Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => navigation.navigate('CreateDecision')}
            >
              <Text style={styles.emptyButtonText}>创建第一个决策</Text>
            </TouchableOpacity>
          </View>
        ) : (
          recentDecisions.map((decision) => (
            <TouchableOpacity
              key={decision.id}
              style={styles.decisionCard}
              onPress={() => navigation.navigate('DecisionDetail', { decisionId: decision.id })}
            >
              <View style={styles.decisionHeader}>
                <Text style={styles.decisionTitle}>{decision.title}</Text>
                <View style={styles.decisionMeta}>
                  <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(decision.priority) }]} />
                  <Text style={styles.decisionStatus}>
                    {getDecisionStatusText(decision.status)}
                  </Text>
                </View>
              </View>
              
              {decision.description && (
                <Text style={styles.decisionDescription} numberOfLines={2}>
                  {decision.description}
                </Text>
              )}
              
              <View style={styles.decisionFooter}>
                <Text style={styles.decisionCategory}>{decision.category || '未分类'}</Text>
                <Text style={styles.decisionDate}>
                  {new Date(decision.created_at).toLocaleDateString()}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>决策统计</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{recentDecisions.length}</Text>
            <Text style={styles.statLabel}>待决定</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>本周决定</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>决策准确率</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  quickActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#6200ee',
  },
  secondaryButton: {
    backgroundColor: '#03DAC6',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  emptyButton: {
    backgroundColor: '#6200ee',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  decisionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  decisionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  decisionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 12,
  },
  decisionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  decisionStatus: {
    fontSize: 12,
    color: '#666',
  },
  decisionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  decisionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  decisionCategory: {
    fontSize: 12,
    color: '#6200ee',
    backgroundColor: '#f3e5f5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  decisionDate: {
    fontSize: 12,
    color: '#999',
  },
  statsSection: {
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#6200ee',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});

export default HomeScreen;
