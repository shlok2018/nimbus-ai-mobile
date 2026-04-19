import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';

const BACKEND = 'https://nimbus-backend-qryv.onrender.com';

export default function ResourcesScreen() {
  const [activeTab, setActiveTab] = useState('ec2');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const tabs = [
    { id: 'ec2', label: '🖥 EC2', endpoint: '/api/ec2/instances' },
    { id: 's3', label: '🪣 S3', endpoint: '/api/s3/buckets' },
    { id: 'lambda', label: '⚡ Lambda', endpoint: '/api/lambda/functions' },
    { id: 'rds', label: '🗄 RDS', endpoint: '/api/rds/instances' },
  ];

  const loadData = async (tabId: string, isRefresh = false) => {
    const tab = tabs.find(t => t.id === tabId);
    if (!tab) return;
    isRefresh ? setRefreshing(true) : setLoading(true);
    try {
      const res = await fetch(BACKEND + tab.endpoint);
      const json = await res.json();
      setData(json);
    } catch (e) {
      setData(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const switchTab = (tabId: string) => {
    setActiveTab(tabId);
    setData(null);
    loadData(tabId);
  };

  const onRefresh = () => loadData(activeTab, true);

  const renderEC2 = () => (
    data?.instances?.map((i: any) => (
      <View key={i.id} style={styles.resourceCard}>
        <View style={styles.resourceHeader}>
          <Text style={styles.resourceName}>{i.name}</Text>
          <View style={[styles.stateBadge, { backgroundColor: i.state === 'running' ? 'rgba(0,212,170,.15)' : 'rgba(255,79,79,.15)' }]}>
            <Text style={[styles.stateText, { color: i.state === 'running' ? '#00d4aa' : '#ff4f4f' }]}>
              {i.state === 'running' ? '● ' : '○ '}{i.state}
            </Text>
          </View>
        </View>
        <Text style={styles.resourceId}>{i.id}</Text>
        <View style={styles.resourceMeta}>
          <MetaItem label="Type" value={i.type} />
          <MetaItem label="AZ" value={i.az} />
          <MetaItem label="IP" value={i.publicIp || i.privateIp || 'N/A'} />
        </View>
      </View>
    )) || <EmptyState message="No EC2 instances found" />
  );

  const renderS3 = () => (
    data?.buckets?.map((b: any) => (
      <View key={b.name} style={styles.resourceCard}>
        <View style={styles.resourceHeader}>
          <Text style={styles.resourceName}>🪣 {b.name}</Text>
          {b.isPublic && <View style={styles.publicBadge}><Text style={styles.publicText}>PUBLIC ⚠️</Text></View>}
        </View>
        <View style={styles.resourceMeta}>
          <MetaItem label="Region" value={b.region} />
          <MetaItem label="Created" value={new Date(b.created).toLocaleDateString()} />
        </View>
      </View>
    )) || <EmptyState message="No S3 buckets found" />
  );

  const renderLambda = () => (
    data?.functions?.map((f: any) => (
      <View key={f.name} style={styles.resourceCard}>
        <Text style={styles.resourceName}>⚡ {f.name}</Text>
        <View style={styles.resourceMeta}>
          <MetaItem label="Runtime" value={f.runtime} />
          <MetaItem label="Memory" value={`${f.memory}MB`} />
          <MetaItem label="Timeout" value={`${f.timeout}s`} />
        </View>
      </View>
    )) || <EmptyState message="No Lambda functions found" />
  );

  const renderRDS = () => (
    data?.instances?.map((d: any) => (
      <View key={d.id} style={styles.resourceCard}>
        <View style={styles.resourceHeader}>
          <Text style={styles.resourceName}>🗄 {d.id}</Text>
          <View style={[styles.stateBadge, { backgroundColor: 'rgba(0,212,170,.15)' }]}>
            <Text style={[styles.stateText, { color: '#00d4aa' }]}>{d.status}</Text>
          </View>
        </View>
        <View style={styles.resourceMeta}>
          <MetaItem label="Engine" value={d.engine} />
          <MetaItem label="Class" value={d.class} />
          <MetaItem label="MultiAZ" value={d.multiAZ ? 'Yes' : 'No'} />
          <MetaItem label="Encrypted" value={d.encrypted ? '✅' : '❌'} />
        </View>
      </View>
    )) || <EmptyState message="No RDS instances found" />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>☁️ AWS Resources</Text>
        <Text style={styles.headerSub}>Live data from your AWS account</Text>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {tabs.map(tab => (
          <TouchableOpacity key={tab.id} style={[styles.tab, activeTab === tab.id && styles.activeTab]} onPress={() => switchTab(tab.id)}>
            <Text style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content */}
      <ScrollView style={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ff8c42" />}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#ff8c42" />
            <Text style={styles.loadingText}>Loading {activeTab.toUpperCase()}...</Text>
          </View>
        ) : !data ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.emptyText}>Pull down to refresh or tap a tab to load data</Text>
          </View>
        ) : (
          <View style={{ padding: 16, gap: 10 }}>
            {activeTab === 'ec2' && renderEC2()}
            {activeTab === 's3' && renderS3()}
            {activeTab === 'lambda' && renderLambda()}
            {activeTab === 'rds' && renderRDS()}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ marginRight: 16, marginTop: 6 }}>
      <Text style={{ color: '#4a5568', fontSize: 10 }}>{label}</Text>
      <Text style={{ color: '#dde3f0', fontSize: 12, fontWeight: '600' }}>{value || '—'}</Text>
    </View>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <View style={{ padding: 40, alignItems: 'center' }}>
      <Text style={{ color: '#4a5568', fontSize: 14 }}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07080d' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#0c0e17', borderBottomWidth: 1, borderBottomColor: '#1a1f35' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  headerSub: { color: '#4a5568', fontSize: 12, marginTop: 4 },
  tabs: { maxHeight: 52, backgroundColor: '#0c0e17', borderBottomWidth: 1, borderBottomColor: '#1a1f35' },
  tab: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: '#07080d', height: 36, justifyContent: 'center' },
  activeTab: { backgroundColor: 'rgba(255,140,66,.15)', borderWidth: 1, borderColor: 'rgba(255,140,66,.3)' },
  tabText: { color: '#4a5568', fontSize: 13, fontWeight: '600' },
  activeTabText: { color: '#ff8c42' },
  content: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  loadingText: { color: '#ff8c42', marginTop: 12, fontSize: 14 },
  emptyText: { color: '#4a5568', fontSize: 14, textAlign: 'center' },
  resourceCard: { backgroundColor: '#0c0e17', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#1a1f35' },
  resourceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  resourceName: { color: '#dde3f0', fontSize: 14, fontWeight: '700', flex: 1 },
  resourceId: { color: '#4a5568', fontSize: 11, fontFamily: 'monospace', marginBottom: 8 },
  resourceMeta: { flexDirection: 'row', flexWrap: 'wrap' },
  stateBadge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  stateText: { fontSize: 11, fontWeight: '600' },
  publicBadge: { backgroundColor: 'rgba(255,79,79,.15)', borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  publicText: { color: '#ff4f4f', fontSize: 10, fontWeight: '700' },
});
