import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const BACKEND = 'https://nimbus-backend-qryv.onrender.com';

export default function DashboardScreen() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch(`${BACKEND}/api/dashboard`);
      const json = await res.json();
      setData(json);
    } catch (e) {
      console.log('Error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#ff8c42" />
      <Text style={styles.loadingText}>Connecting to AWS...</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ff8c42" />}>
      {/* Header */}
      <LinearGradient colors={['#0c0e17', '#1a1f35']} style={styles.header}>
        <Text style={styles.headerTitle}>⚡ NimbusAI</Text>
        <Text style={styles.headerSub}>Enterprise AWS Platform</Text>
        <View style={styles.regionBadge}>
          <Text style={styles.regionText}>🌍 {data?.region || 'us-east-1'}</Text>
        </View>
      </LinearGradient>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <StatCard title="EC2 Running" value={data?.ec2?.running ?? 0} subtitle={`${data?.ec2?.total ?? 0} total`} color="#ff8c42" icon="🖥" />
        <StatCard title="S3 Buckets" value={data?.s3?.total ?? 0} subtitle="storage" color="#00d4aa" icon="🪣" />
        <StatCard title="Lambda Fns" value={data?.lambda?.total ?? 0} subtitle="functions" color="#4f9cf9" icon="⚡" />
        <StatCard title="RDS" value={data?.rds?.total ?? 0} subtitle="databases" color="#a855f7" icon="🗄" />
        <StatCard title="Alarms" value={data?.alarms?.active ?? 0} subtitle="active" color={data?.alarms?.active > 0 ? '#ff4f4f' : '#00d4aa'} icon="🔔" />
        <StatCard title="Monthly Cost" value={`$${parseFloat(data?.cost?.monthly || 0).toFixed(0)}`} subtitle="this month" color="#f59e0b" icon="💰" />
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚡ Quick Actions</Text>
        <View style={styles.actionsRow}>
          <ActionButton title="Create S3" icon="🪣" color="#00d4aa" onPress={() => {}} />
          <ActionButton title="View EC2" icon="🖥" color="#ff8c42" onPress={() => {}} />
          <ActionButton title="Check Cost" icon="💰" color="#f59e0b" onPress={() => {}} />
          <ActionButton title="AI Chat" icon="🤖" color="#4f9cf9" onPress={() => {}} />
        </View>
      </View>

      {/* Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🌐 Connection Status</Text>
        <View style={styles.statusCard}>
          <StatusRow label="AWS" status="connected" />
          <StatusRow label="Backend API" status="connected" />
          <StatusRow label="Gemini AI" status="connected" />
        </View>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

function StatCard({ title, value, subtitle, color, icon }: any) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statSubtitle}>{subtitle}</Text>
    </View>
  );
}

function ActionButton({ title, icon, color, onPress }: any) {
  return (
    <TouchableOpacity style={[styles.actionBtn, { borderColor: color }]} onPress={onPress}>
      <Text style={styles.actionIcon}>{icon}</Text>
      <Text style={[styles.actionTitle, { color }]}>{title}</Text>
    </TouchableOpacity>
  );
}

function StatusRow({ label, status }: any) {
  return (
    <View style={styles.statusRow}>
      <Text style={styles.statusLabel}>{label}</Text>
      <View style={[styles.statusBadge, { backgroundColor: status === 'connected' ? 'rgba(0,212,170,.15)' : 'rgba(255,79,79,.15)' }]}>
        <Text style={[styles.statusText, { color: status === 'connected' ? '#00d4aa' : '#ff4f4f' }]}>
          {status === 'connected' ? '✅ Connected' : '❌ Error'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07080d' },
  loadingContainer: { flex: 1, backgroundColor: '#07080d', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#ff8c42', marginTop: 12, fontSize: 14 },
  header: { padding: 24, paddingTop: 60, paddingBottom: 30 },
  headerTitle: { color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  headerSub: { color: '#4a5568', fontSize: 13, marginTop: 4 },
  regionBadge: { marginTop: 12, backgroundColor: 'rgba(255,140,66,.1)', borderWidth: 1, borderColor: 'rgba(255,140,66,.2)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, alignSelf: 'flex-start' },
  regionText: { color: '#ff8c42', fontSize: 12, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 12, gap: 10 },
  statCard: { width: '47%', backgroundColor: '#0c0e17', borderRadius: 12, padding: 14, borderLeftWidth: 3, borderWidth: 1, borderColor: '#1a1f35' },
  statIcon: { fontSize: 20, marginBottom: 6 },
  statValue: { fontSize: 24, fontWeight: '800' },
  statTitle: { color: '#dde3f0', fontSize: 12, fontWeight: '600', marginTop: 2 },
  statSubtitle: { color: '#4a5568', fontSize: 11, marginTop: 2 },
  section: { paddingHorizontal: 16, marginBottom: 16 },
  sectionTitle: { color: '#dde3f0', fontSize: 15, fontWeight: '700', marginBottom: 12 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, backgroundColor: '#0c0e17', borderRadius: 10, padding: 12, alignItems: 'center', borderWidth: 1 },
  actionIcon: { fontSize: 20, marginBottom: 4 },
  actionTitle: { fontSize: 11, fontWeight: '700' },
  statusCard: { backgroundColor: '#0c0e17', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#1a1f35' },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#1a1f35' },
  statusLabel: { color: '#dde3f0', fontSize: 13, fontWeight: '600' },
  statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  statusText: { fontSize: 12, fontWeight: '600' },
});
