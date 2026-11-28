import { useCallback, useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Badge, Brutal, Button, Chip, Loading, Notice, Screen, TitleBox } from '../../components/ui';
import ProjectForm from '../../components/ProjectForm';
import { C, F, MAX_WIDTH } from '../../theme';

const FILTERS = [
  { key: 'active', label: 'Active' },
  { key: 'hidden', label: 'Hidden' },
  { key: 'all', label: 'All' },
];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('active');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // Responsive grid: 1 column on phones, 2 on large phones/tablets, 3 on wide screens
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width - 32, MAX_WIDTH);
  const columns = contentWidth >= 820 ? 3 : contentWidth >= 540 ? 2 : 1;
  const GAP = 16;
  const cardWidth = (contentWidth - GAP * (columns - 1)) / columns;

  const load = useCallback(async () => {
    setError('');
    const { data, error: dbError } = await supabase
      .from('projects')
      .select('id, title, description, github_url, live_url, is_active, updated_at')
      .order('id', { ascending: true });
    if (dbError) setError('Could not load projects. ' + dbError.message);
    else setProjects(data ?? []);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Soft delete / restore
  const setActive = async (p, isActive) => {
    setBusyId(p.id);
    const { error: dbError } = await supabase
      .from('projects')
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq('id', p.id);
    setBusyId(null);
    if (dbError) return setError('Could not update the project. ' + dbError.message);
    setProjects((list) => list.map((x) => (x.id === p.id ? { ...x, is_active: isActive } : x)));
  };

  const shown = projects.filter((p) =>
    filter === 'all' ? true : filter === 'active' ? p.is_active : !p.is_active);
  const activeCount = projects.filter((p) => p.is_active).length;

  return (
    <Screen refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <View style={styles.top}>
        <View style={{ gap: 10, flexShrink: 1 }}>
          <TitleBox num='01' title='Projects' />
          <Text style={styles.sub}>{activeCount} live on the website · {projects.length - activeCount} hidden</Text>
        </View>
        <Button
          title='Add Project' onPress={() => { setEditing(null); setFormOpen(true); }}
          icon={<Feather name='plus' size={16} color={C.black} />}
        />
      </View>

      <View style={styles.chips}>
        {FILTERS.map((f) => (
          <Chip key={f.key} label={f.label} active={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </View>

      <Notice text={error} />
      {loading && <Loading text='Loading projects…' />}

      {!loading && shown.length === 0 && (
        <Text style={styles.empty}>No {filter === 'all' ? '' : filter} projects.</Text>
      )}

      <View style={[styles.grid, { gap: GAP }]}>
        {shown.map((p) => (
          <Brutal key={p.id} shadow={6} style={{ width: cardWidth - 6 }} innerStyle={[styles.card, !p.is_active && styles.cardHidden]}>
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle} numberOfLines={2}>{p.title}</Text>
              <Badge text={p.is_active ? 'Live' : 'Hidden'} color={p.is_active ? C.yellow : C.white} />
            </View>
            <Text style={styles.cardDesc} numberOfLines={4}>{p.description}</Text>

            <View style={styles.links}>
              <Pressable onPress={() => Linking.openURL(p.github_url)} style={styles.link}>
                <Feather name='github' size={13} color={C.yellow} />
                <Text style={styles.linkText}>Code</Text>
              </Pressable>
              <Pressable onPress={() => Linking.openURL(p.live_url)} style={styles.link}>
                <Feather name='external-link' size={13} color={C.yellow} />
                <Text style={styles.linkText}>Live demo</Text>
              </Pressable>
            </View>

            <View style={styles.actions}>
              <Button
                small variant='light' title='Edit' style={{ flex: 1 }}
                icon={<Feather name='edit-2' size={13} color={C.black} />}
                onPress={() => { setEditing(p); setFormOpen(true); }}
              />
              {p.is_active ? (
                <Button
                  small variant='primary' title='Hide' style={{ flex: 1 }} loading={busyId === p.id}
                  icon={busyId === p.id ? null : <Feather name='eye-off' size={13} color={C.black} />}
                  onPress={() => setActive(p, false)}
                />
              ) : (
                <Button
                  small variant='yellow' title='Restore' style={{ flex: 1 }} loading={busyId === p.id}
                  icon={busyId === p.id ? null : <Feather name='rotate-ccw' size={13} color={C.black} />}
                  onPress={() => setActive(p, true)}
                />
              )}
            </View>
          </Brutal>
        ))}
      </View>

      <ProjectForm
        visible={formOpen}
        project={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => { setFormOpen(false); load(); }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 14 },
  sub: { fontFamily: F.medium, fontSize: 13, color: C.black },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  empty: { fontFamily: F.medium, color: C.navy, fontSize: 14, paddingVertical: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  card: { borderTopWidth: 8, borderTopColor: C.orange, padding: 16, gap: 10, flex: 1 },
  cardHidden: { borderTopColor: '#7a8aa3', opacity: 0.85 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  cardTitle: { flex: 1, fontFamily: F.bold, fontSize: 16, color: C.yellow },
  cardDesc: { fontFamily: F.regular, fontSize: 13, lineHeight: 20, color: C.muted },
  links: { flexDirection: 'row', gap: 16, paddingTop: 2 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  linkText: { fontFamily: F.semi, fontSize: 12, color: C.yellow, textDecorationLine: 'underline' },
  actions: { flexDirection: 'row', gap: 10, paddingTop: 10, borderTopWidth: 2, borderTopColor: 'rgba(255,255,255,0.15)', borderStyle: 'dashed' },
});
