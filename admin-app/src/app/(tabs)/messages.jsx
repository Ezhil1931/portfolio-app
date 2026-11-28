import { useCallback, useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Brutal, Button, Chip, Loading, Notice, Screen, TitleBox } from '../../components/ui';
import { C, F } from '../../theme';

const formatDate = (iso) =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [archived, setArchived] = useState(false); // false = inbox, true = archive
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setError('');
    const { data, error: dbError } = await supabase
      .from('messages')
      .select('id, name, email, message, created_at, is_active')
      .eq('is_active', !archived)
      .order('created_at', { ascending: false });
    if (dbError) setError('Could not load messages. ' + dbError.message);
    else setMessages(data ?? []);
    setLoading(false);
    setRefreshing(false);
  }, [archived]);

  useEffect(() => { setLoading(true); load(); }, [load]);

  // Soft delete (archive) or restore
  const setActive = async (m, isActive) => {
    setBusyId(m.id);
    const { error: dbError } = await supabase.from('messages').update({ is_active: isActive }).eq('id', m.id);
    setBusyId(null);
    if (dbError) return setError('Could not update the message. ' + dbError.message);
    setMessages((list) => list.filter((x) => x.id !== m.id));
  };

  const reply = (m) =>
    Linking.openURL(`mailto:${m.email}?subject=${encodeURIComponent('Re: Your message on my portfolio')}`);

  return (
    <Screen refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <View style={{ gap: 10 }}>
        <TitleBox num='02' title='Messages' />
        <Text style={styles.sub}>Messages sent from the contact form on your website.</Text>
      </View>

      <View style={styles.chips}>
        <Chip label='Inbox' active={!archived} onPress={() => setArchived(false)} />
        <Chip label='Archived' active={archived} onPress={() => setArchived(true)} />
      </View>

      <Notice text={error} />
      {loading && <Loading text='Loading messages…' />}
      {!loading && messages.length === 0 && (
        <Text style={styles.empty}>{archived ? 'No archived messages.' : 'No new messages.'}</Text>
      )}

      <View style={{ gap: 16 }}>
        {messages.map((m) => (
          <Brutal key={m.id} shadow={6} bg={C.white} innerStyle={styles.card}>
            <View style={styles.head}>
              <View style={styles.avatar}><Text style={styles.avatarText}>{m.name.charAt(0).toUpperCase()}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name} numberOfLines={1}>{m.name}</Text>
                <Pressable onPress={() => reply(m)}>
                  <Text style={styles.email} numberOfLines={1}>{m.email}</Text>
                </Pressable>
              </View>
              <Text style={styles.date}>{formatDate(m.created_at)}</Text>
            </View>

            <Text style={styles.body}>{m.message}</Text>

            <View style={styles.actions}>
              <Button
                small variant='dark' title='Reply' onPress={() => reply(m)}
                icon={<Feather name='corner-up-left' size={13} color={C.white} />}
              />
              {archived ? (
                <Button
                  small variant='yellow' title='Restore' loading={busyId === m.id} onPress={() => setActive(m, true)}
                  icon={busyId === m.id ? null : <Feather name='inbox' size={13} color={C.black} />}
                />
              ) : (
                <Button
                  small variant='primary' title='Archive' loading={busyId === m.id} onPress={() => setActive(m, false)}
                  icon={busyId === m.id ? null : <Feather name='archive' size={13} color={C.black} />}
                />
              )}
            </View>
          </Brutal>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: { fontFamily: F.medium, fontSize: 13, color: C.black },
  chips: { flexDirection: 'row', gap: 8 },
  empty: { fontFamily: F.medium, color: C.navy, fontSize: 14, paddingVertical: 10 },
  card: { padding: 16, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  avatar: { width: 40, height: 40, backgroundColor: C.orange, borderWidth: 2, borderColor: C.black, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: F.display, fontSize: 18, color: C.black },
  name: { fontFamily: F.bold, fontSize: 15, color: C.black },
  email: { fontFamily: F.medium, fontSize: 13, color: C.navy, textDecorationLine: 'underline' },
  date: { fontFamily: F.medium, fontSize: 11, color: '#555' },
  body: { fontFamily: F.regular, fontSize: 14, lineHeight: 22, color: '#111' },
  actions: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', paddingTop: 10, borderTopWidth: 2, borderTopColor: '#e5e5e5' },
});
