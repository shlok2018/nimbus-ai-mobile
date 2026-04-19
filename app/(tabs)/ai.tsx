import { useState, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';

const BACKEND = 'https://nimbus-backend-qryv.onrender.com';

export default function AIScreen() {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Hi! I\'m NimbusAI — your expert AWS DevOps engineer. Ask me anything about your infrastructure, costs, security, or architecture!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const suggestions = [
    'How do I reduce AWS costs?',
    'Create an S3 bucket with encryption',
    'Set up auto scaling for EC2',
    'Best practices for IAM security',
  ];

  const sendMessage = async (text?: string) => {
    const message = text || input.trim();
    if (!message) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: message }]);
    setLoading(true);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const res = await fetch(`${BACKEND}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', text: data.reply || data.error || 'No response' }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', text: '❌ Backend not connected. Make sure your server is running.' }]);
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🤖 AI Command Center</Text>
        <Text style={styles.headerSub}>Powered by Gemini 3 · AWS Expert Mode</Text>
      </View>

      {/* Messages */}
      <ScrollView ref={scrollRef} style={styles.messages} contentContainerStyle={{ padding: 16, gap: 12 }}>
        {messages.map((msg, i) => (
          <View key={i} style={[styles.bubble, msg.role === 'user' ? styles.userBubble : styles.aiBubble]}>
            {msg.role === 'ai' && <Text style={styles.aiLabel}>NIMBUSAI</Text>}
            <Text style={[styles.bubbleText, msg.role === 'user' ? styles.userText : styles.aiText]}>
              {msg.text}
            </Text>
          </View>
        ))}
        {loading && (
          <View style={styles.aiBubble}>
            <Text style={styles.aiLabel}>NIMBUSAI</Text>
            <ActivityIndicator size="small" color="#ff8c42" />
          </View>
        )}
      </ScrollView>

      {/* Suggestions */}
      {messages.length === 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestions} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
          {suggestions.map((s, i) => (
            <TouchableOpacity key={i} style={styles.suggestion} onPress={() => sendMessage(s)}>
              <Text style={styles.suggestionText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Ask anything about AWS..."
          placeholderTextColor="#3d4560"
          multiline
          onSubmitEditing={() => sendMessage()}
        />
        <TouchableOpacity style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]} onPress={() => sendMessage()} disabled={!input.trim() || loading}>
          <Text style={styles.sendIcon}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07080d' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#0c0e17', borderBottomWidth: 1, borderBottomColor: '#1a1f35' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  headerSub: { color: '#4a5568', fontSize: 12, marginTop: 4 },
  messages: { flex: 1 },
  bubble: { borderRadius: 12, padding: 12, maxWidth: '90%' },
  aiBubble: { backgroundColor: '#0c0e17', borderWidth: 1, borderColor: '#1a1f35', alignSelf: 'flex-start', maxWidth: '90%', borderRadius: 12, padding: 12, marginBottom: 8 },
  userBubble: { backgroundColor: 'rgba(255,140,66,.15)', borderWidth: 1, borderColor: 'rgba(255,140,66,.25)', alignSelf: 'flex-end', marginBottom: 8 },
  aiLabel: { color: '#ff8c42', fontSize: 10, fontWeight: '700', marginBottom: 6, letterSpacing: 0.5 },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  aiText: { color: '#dde3f0' },
  userText: { color: '#ff8c42' },
  suggestions: { maxHeight: 50, marginBottom: 8 },
  suggestion: { backgroundColor: '#0c0e17', borderWidth: 1, borderColor: '#1a1f35', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, height: 36 },
  suggestionText: { color: '#7a8499', fontSize: 12 },
  inputRow: { flexDirection: 'row', padding: 12, gap: 8, backgroundColor: '#0c0e17', borderTopWidth: 1, borderTopColor: '#1a1f35' },
  input: { flex: 1, backgroundColor: '#07080d', borderWidth: 1, borderColor: '#1a1f35', borderRadius: 12, padding: 12, color: '#dde3f0', fontSize: 14, maxHeight: 100 },
  sendBtn: { width: 44, height: 44, backgroundColor: '#ff8c42', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  sendBtnDisabled: { backgroundColor: '#1a1f35' },
  sendIcon: { color: '#000', fontSize: 18, fontWeight: '800' },
});
