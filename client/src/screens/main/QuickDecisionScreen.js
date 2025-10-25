import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  FlatList,
} from 'react-native';
import { aiAPI } from '../../services/api';

const QuickDecisionScreen = () => {
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState('');
  const [options, setOptions] = useState([]);
  const [newOption, setNewOption] = useState('');
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);

  const categories = [
    '饮食', '购物', '时间安排', '娱乐', '工作', '学习', '健康', '其他'
  ];

  const addOption = () => {
    if (newOption.trim()) {
      setOptions([...options, newOption.trim()]);
      setNewOption('');
    }
  };

  const removeOption = (index) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const getSuggestion = async () => {
    if (!question.trim()) {
      Alert.alert('提示', '请输入决策问题');
      return;
    }

    if (options.length < 2) {
      Alert.alert('提示', '至少需要2个选项');
      return;
    }

    try {
      setLoading(true);
      const response = await aiAPI.quickSuggest(question, category, options);
      setSuggestion(response.data);
    } catch (error) {
      console.error('获取建议失败:', error);
      Alert.alert('错误', '获取AI建议失败');
    } finally {
      setLoading(false);
    }
  };

  const resetDecision = () => {
    setQuestion('');
    setCategory('');
    setOptions([]);
    setNewOption('');
    setSuggestion(null);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>快速决策</Text>
        <Text style={styles.subtitle}>让AI帮您快速做出决定</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>决策问题</Text>
          <TextInput
            style={styles.textInput}
            placeholder="例如：今天中午吃什么？"
            value={question}
            onChangeText={setQuestion}
            multiline
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>分类</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.categoryContainer}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    category === cat && styles.categoryButtonActive
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[
                    styles.categoryButtonText,
                    category === cat && styles.categoryButtonTextActive
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>选项列表</Text>
          <View style={styles.optionInputContainer}>
            <TextInput
              style={styles.optionInput}
              placeholder="添加选项..."
              value={newOption}
              onChangeText={setNewOption}
              onSubmitEditing={addOption}
            />
            <TouchableOpacity style={styles.addButton} onPress={addOption}>
              <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={options}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }) => (
              <View style={styles.optionItem}>
                <Text style={styles.optionText}>{item}</Text>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeOption(index)}
                >
                  <Text style={styles.removeButtonText}>×</Text>
                </TouchableOpacity>
              </View>
            )}
            style={styles.optionsList}
          />
        </View>

        <TouchableOpacity
          style={[styles.suggestButton, loading && styles.suggestButtonDisabled]}
          onPress={getSuggestion}
          disabled={loading}
        >
          <Text style={styles.suggestButtonText}>
            {loading ? '分析中...' : '获取AI建议'}
          </Text>
        </TouchableOpacity>

        {suggestion && (
          <View style={styles.suggestionCard}>
            <Text style={styles.suggestionTitle}>AI建议</Text>
            <Text style={styles.suggestionText}>
              推荐选项：{options[suggestion.suggestion.recommendedOption - 1]}
            </Text>
            <Text style={styles.suggestionReason}>
              {suggestion.suggestion.reasoning}
            </Text>
            <View style={styles.confidenceContainer}>
              <Text style={styles.confidenceLabel}>置信度：</Text>
              <Text style={styles.confidenceValue}>
                {Math.round(suggestion.confidence * 100)}%
              </Text>
            </View>
          </View>
        )}

        <TouchableOpacity style={styles.resetButton} onPress={resetDecision}>
          <Text style={styles.resetButtonText}>重新开始</Text>
        </TouchableOpacity>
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categoryContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  categoryButtonActive: {
    backgroundColor: '#6200ee',
    borderColor: '#6200ee',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#666',
  },
  categoryButtonTextActive: {
    color: 'white',
  },
  optionInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionInput: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  addButton: {
    backgroundColor: '#6200ee',
    borderRadius: 8,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  optionsList: {
    marginTop: 8,
    maxHeight: 200,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  removeButton: {
    backgroundColor: '#f44336',
    borderRadius: 4,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  suggestButton: {
    backgroundColor: '#6200ee',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  suggestButtonDisabled: {
    backgroundColor: '#ccc',
  },
  suggestButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  suggestionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  suggestionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  suggestionText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    fontWeight: 'bold',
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
  resetButton: {
    backgroundColor: '#f44336',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  resetButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default QuickDecisionScreen;
