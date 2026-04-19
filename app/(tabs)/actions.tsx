// ═══════════════════════════════════════
// SAVE AS: app/(tabs)/actions.tsx
// ═══════════════════════════════════════
import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';

const BACKEND = 'https://nimbus-backend-qryv.onrender.com';

export default function ActionsScreen() {
  const [bucketName, setBucketName] = useState('');
  const [loading, setLoading] = useState<string | null>(null);

  const showResult = (title: string, message: string, isError = false) => {
    Alert.alert(isError ? '❌ Error' : '✅ Success', message);
  };

  const createBucket = async () => {
    if (!bucketName) { Alert.alert('Error', 'Enter a bucket name'); return; }
    setLoading('s3-create');
    try {
      const res = await fetch(`${BACKEND}/api/actions/s3/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bucketName, region: 'us-east-1' })
      });
      const data = await res.json();
      data.success ? showResult('Success', `Bucket "${bucketName}" created with encryption!`) : showResult('Error', data.error, true);
      if (data.success) setBucketName('');
    } catch (e) { showResult('Error', 'Backend not connected', true); }
    finally { setLoading(null); }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⚡ Quick Actions</Text>
        <Text style={styles.headerSub}>One-click AWS resource management</Text>
      </View>

      <View style={styles.content}>
        {/* S3 Actions */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🪣 S3 Bucket</Text>
          <TextInput
            style={styles.input}
            value={bucketName}
            onChangeText={setBucketName}
            placeholder="Enter bucket name..."
            placeholderTextColor="#3d4560"
          />
          <TouchableOpacity style={styles.primaryBtn} onPress={createBucket} disabled={loading === 's3-create'}>
            <Text style={styles.primaryBtnText}>{loading === 's3-create' ? 'Creating...' : '+ Create Bucket'}</Text>
          </TouchableOpacity>
        </View>

        {/* EC2 Actions */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🖥 EC2 Instances</Text>
          <Text style={styles.cardDesc}>Manage your EC2 instances directly from mobile</Text>
          <View style={styles.btnRow}>
            <TouchableOpacity style={[styles.actionBtn, { borderColor: '#00d4aa' }]}>
              <Text style={[styles.actionBtnText, { color: '#00d4aa' }]}>▶ Start</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { borderColor: '#ff4f4f' }]}>
              <Text style={[styles.actionBtnText, { color: '#ff4f4f' }]}>⏹ Stop</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { borderColor: '#f59e0b' }]}>
              <Text style={[styles.actionBtnText, { color: '#f59e0b' }]}>↺ Reboot</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* RDS Actions */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🗄 RDS Backup</Text>
          <Text style={styles.cardDesc}>Create instant database snapshots</Text>
          <TouchableOpacity style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>📸 Create Snapshot</Text>
          </TouchableOpacity>
        </View>

        {/* Lambda Actions */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>⚡ Lambda</Text>
          <Text style={styles.cardDesc}>Invoke Lambda functions remotely</Text>
          <TouchableOpacity style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>▶ Invoke Function</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07080d' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#0c0e17', borderBottomWidth: 1, borderBottomColor: '#1a1f35' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  headerSub: { color: '#4a5568', fontSize: 12, marginTop: 4 },
  content: { padding: 16, gap: 12 },
  card: { backgroundColor: '#0c0e17', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#1a1f35', marginBottom: 12 },
  cardTitle: { color: '#dde3f0', fontSize: 15, fontWeight: '700', marginBottom: 10 },
  cardDesc: { color: '#4a5568', fontSize: 13, marginBottom: 12 },
  input: { backgroundColor: '#07080d', borderWidth: 1, borderColor: '#1a1f35', borderRadius: 8, padding: 12, color: '#dde3f0', fontSize: 14, marginBottom: 10 },
  primaryBtn: { backgroundColor: '#ff8c42', borderRadius: 8, padding: 12, alignItems: 'center' },
  primaryBtnText: { color: '#000', fontSize: 14, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, borderWidth: 1, borderRadius: 8, padding: 10, alignItems: 'center' },
  actionBtnText: { fontSize: 13, fontWeight: '700' },
});
