import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { decisionsAPI, aiAPI } from '../../services/api';

const DecisionDetailScreen = ({ route, navigation }) => {
  const { decisionId } = route.params;
  const [decision, setDecision] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    loadDecision();
  }, [decisionId]);

  const loadDecision = async () => {
    try {
      setLoading(true);
      const response = await decisionsAPI.getById(decisionId);
      setDecision(response.data);
    } catch (error) {
      console.error('加载决策详情失败:', error);
      Alert.alert('错误', '加载决策详情失败');
    } finally {
      setLoading(false);
    }
  };

  const getAISuggestion = async () => {
    try {
      setAiLoading(true);
      const response = await aiAPI.suggest(decisionId, '请为这个决策提供建议');
      setAiSuggestion(response.data);
      setShowAIModal(true);
    } catch (error) {
      console.error('获取AI建议失败:', error);
      Alert.alert('错误', '获取AI建议失败');
    } finally {
      setAiLoading(false);
    }
  };

  const selectOption = async (optionId) => {
    try {
      await decisionsAPI.selectOption(decisionId, optionId);
      Alert.alert('成功', '选项已选择', [
        { text: '确定', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('选择选项失败:', error);
      Alert.alert('错误', '选择选项失败');
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return '待决定';
      case 'decided': return '已决定';
      default: return '未知';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#FF9800';
      case 'decided': return '#4CAF50';
      default: return '#9E9E9E';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 1: return '#4CAF50';
      case 2: return '#FF9800';
      case 3: return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getPriorityText = (priority) => {
    switch (priority) {
      case 1: return '低优先级';
      case 2: return '中优先级';
      case 3: return '高优先级';
      default: return '未知优先级';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  if (!decision) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>决策不存在</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{decision.title}</Text>
        <View style={styles.metaContainer}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(decision.status) }]}>
            <Text style={styles.statusText}>{getStatusText(decision.status)}</Text>
          </View>
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(decision.priority) }]}>
            <Text style={styles.priorityText}>{getPriorityText(decision.priority)}</Text>
          </View>
        </View>
      </View>

      {decision.description && (
        <View style={styles.descriptionContainer}>
          <Text style={styles.descriptionLabel}>描述</Text>
          <Text style={styles.descriptionText}>{decision.description}</Text>
        </View>
      )}

      <View style={styles.categoryContainer}>
        <Text style={styles.categoryLabel}>分类</Text>
        <Text style={styles.categoryText}>{decision.category || '未分类'}</Text>
      </View>

      <View style={styles.optionsContainer}>
        <View style={styles.optionsHeader}>
          <Text style={styles.optionsTitle}>选项列表</Text>
          {decision.status === 'pending' && (
            <TouchableOpacity
              style={[styles.aiButton, aiLoading && styles.aiButtonDisabled]}
              onPress={getAISuggestion}
              disabled={aiLoading}
            >
              <Text style={styles.aiButtonText}>
                {aiLoading ? '分析中...' : 'AI建议'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {decision.options && decision.options.map((option, index) => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.optionCard,
              option.is_selected && styles.optionCardSelected
            ]}
            onPress={() => decision.status === 'pending' && selectOption(option.id)}
            disabled={decision.status === 'decided'}
          >
            <View style={styles.optionHeader}>
              <Text style={styles.optionTitle}>{option.title}</Text>
              {option.is_selected && (
                <View style={styles.selectedBadge}>
                  <Text style={styles.selectedText}>已选择</Text>
                </View>
              )}
            </View>

            {option.description && (
              <Text style={styles.optionDescription}>{option.description}</Text>
            )}

            {(option.pros || option.cons) && (
              <View style={styles.optionAnalysis}>
                {option.pros && (
                  <View style={styles.prosContainer}>
                    <Text style={styles.analysisLabel}>优点：</Text>
                    <Text style={styles.analysisText}>{option.pros}</Text>
                  </View>
                )}
                {option.cons && (
                  <View style={styles.consContainer}>
                    <Text style={styles.analysisLabel}>缺点：</Text>
                    <Text style={styles.analysisText}>{option.cons}</Text>
                  </View>
                )}
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.dateContainer}>
        <Text style={styles.dateLabel}>创建时间</Text>
        <Text style={styles.dateText}>
          {new Date(decision.created_at).toLocaleString()}
        </Text>
        {decision.decided_at && (
          <>
            <Text style={styles.dateLabel}>决定时间</Text>
            <Text style={styles.dateText}>
              {new Date(decision.decided_at).toLocaleString()}
            </Text>
          </>
        )}
      </View>

      {/* AI建议模态框 */}
      <Modal
        visible={showAIModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAIModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>AI建议</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowAIModal(false)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </View>

            {aiSuggestion && (
              <View style={styles.suggestionContent}>
                <Text style={styles.suggestionText}>
                  推荐选项：{decision.options[aiSuggestion.suggestion.recommendedOption - 1]?.title}
                </Text>
                <Text style={styles.suggestionReason}>
                  {aiSuggestion.suggestion.reasoning}
                </Text>
                <View style={styles.confidenceContainer}>
                  <Text style={styles.confidenceLabel}>置信度：</Text>
                  <Text style={styles.confidenceValue}>
                    {Math.round(aiSuggestion.confidence * 100)}%
                  </Text>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowAIModal(false)}
            >
              <Text style={styles.modalCloseButtonText}>关闭</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#f44336',
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  metaContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  priorityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  priorityText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  descriptionContainer: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 1,
  },
  descriptionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  categoryContainer: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 1,
  },
  categoryLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 16,
    color: '#666',
  },
  optionsContainer: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 1,
  },
  optionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  optionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  aiButton: {
    backgroundColor: '#6200ee',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  aiButtonDisabled: {
    backgroundColor: '#ccc',
  },
  aiButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  optionCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    backgroundColor: '#e8f5e8',
    borderColor: '#4CAF50',
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  selectedBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  selectedText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  optionAnalysis: {
    gap: 8,
  },
  prosContainer: {
    backgroundColor: '#e8f5e8',
    padding: 12,
    borderRadius: 8,
  },
  consContainer: {
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
  },
  analysisLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  analysisText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  dateContainer: {
    backgroundColor: 'white',
    padding: 20,
  },
  dateLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    maxWidth: '90%',
    width: '100%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    backgroundColor: '#f44336',
    borderRadius: 16,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  suggestionContent: {
    marginBottom: 20,
  },
  suggestionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  suggestionReason: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  confidenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  confidenceLabel: {
    fontSize: 14,
    color: '#666',
  },
  confidenceValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  modalCloseButton: {
    backgroundColor: '#6200ee',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default DecisionDetailScreen;
