// ═══════════════════════════════════════
// SAVE AS: app/(tabs)/costs.tsx
// ═══════════════════════════════════════
import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';

const BACKEND = 'https://nimbus-backend-qryv.onrender.com';

export default function CostsScreen() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCosts = async (isRefresh = false) => {
    try {
      const res = await fetch(`${BACKEND}/api/cost/monthly`);
      const json = await res.json();
      setData(json);
    } catch (e) { setData(null); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchCosts(); }, []);

  const colors = ['#ff8c42', '#00d4aa', '#4f9cf9', '#a855f7', '#f59e0b', '#ff4f4f', '#10b981'];

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchCosts(true); }} tintColor="#ff8c42" />}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>💰 Cost Dashboard</Text>
        <Text style={styles.headerSub}>Month-to-date AWS spending</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ff8c42" />
          <Text style={styles.loadingText}>Loading costs...</Text>
        </View>
      ) : !data ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.emptyText}>Pull down to refresh</Text>
        </View>
      ) : (
        <View style={styles.content}>
          {/* Total Cost */}
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Total This Month</Text>
            <Text style={styles.totalValue}>${parseFloat(data.total || 0).toFixed(2)}</Text>
            <Text style={styles.totalCurrency}>USD</Text>
          </View>

          {/* Service Breakdown */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>💸 Cost by Service</Text>
            {data.services?.slice(0, 10).map((s: any, i: number) => (
              <View key={i} style={styles.serviceRow}>
                <View style={styles.serviceLeft}>
                  <View style={[styles.dot, { backgroundColor: colors[i % colors.length] }]} />
                  <Text style={styles.serviceName} numberOfLines={1}>{s.service.replace('Amazon ', '').replace('AWS ', '')}</Text>
                </View>
                <Text style={[styles.serviceCost, { color: colors[i % colors.length] }]}>${s.cost}</Text>
              </View>
            ))}
          </View>

          {/* Cost Tips */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>💡 Cost Optimization Tips</Text>
            <TipItem tip="Use Reserved Instances for predictable workloads — save up to 72%" />
            <TipItem tip="Enable S3 Intelligent-Tiering for automatic cost optimization" />
            <TipItem tip="Stop unused EC2 instances — check for instances running overnight" />
            <TipItem tip="Use Spot Instances for fault-tolerant workloads — save up to 90%" />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function TipItem({ tip }: { tip: string }) {
  return (
    <View style={{ flexDirection: 'row', marginBottom: 10, gap: 8 }}>
      <Text style={{ color: '#ff8c42', fontSize: 14 }}>•</Text>
      <Text style={{ color: '#7a8499', fontSize: 13, flex: 1, lineHeight: 18 }}>{tip}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07080d' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#0c0e17', borderBottomWidth: 1, borderBottomColor: '#1a1f35' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  headerSub: { color: '#4a5568', fontSize: 12, marginTop: 4 },
  content: { padding: 16, gap: 12 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 60 },
  loadingText: { color: '#ff8c42', marginTop: 12, fontSize: 14 },
  emptyText: { color: '#4a5568', fontSize: 14 },
  totalCard: { backgroundColor: '#0c0e17', borderRadius: 12, padding: 24, borderWidth: 1, borderColor: 'rgba(255,140,66,.2)', alignItems: 'center', marginBottom: 4 },
  totalLabel: { color: '#4a5568', fontSize: 13, fontWeight: '600', marginBottom: 8 },
  totalValue: { color: '#ff8c42', fontSize: 48, fontWeight: '800' },
  totalCurrency: { color: '#4a5568', fontSize: 13, marginTop: 4 },
  card: { backgroundColor: '#0c0e17', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#1a1f35', marginBottom: 4 },
  cardTitle: { color: '#dde3f0', fontSize: 15, fontWeight: '700', marginBottom: 14 },
  serviceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#1a1f35' },
  serviceLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  serviceName: { color: '#dde3f0', fontSize: 13, flex: 1 },
  serviceCost: { fontSize: 13, fontWeight: '700' },
});
