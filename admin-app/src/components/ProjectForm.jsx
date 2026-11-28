import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { Brutal, Button, Field, Notice } from './ui';
import { C, F } from '../theme';

const empty = { title: '', description: '', github_url: '', live_url: '' };
const isUrl = (v) => /^https?:\/\/\S+\.\S+/.test(v.trim());

// Add a new project, or edit an existing one when `project` is passed
export default function ProjectForm({ visible, project, onClose, onSaved }) {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const editing = !!project;

  useEffect(() => {
    if (visible) {
      setForm(project ? {
        title: project.title, description: project.description,
        github_url: project.github_url, live_url: project.live_url,
      } : empty);
      setError('');
    }
  }, [visible, project]);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    const data = {
      title: form.title.trim(),
      description: form.description.trim(),
      github_url: form.github_url.trim(),
      live_url: form.live_url.trim(),
    };
    if (!data.title || !data.description) return setError('Title and description are required.');
    if (!isUrl(data.github_url) || !isUrl(data.live_url)) return setError('Both links must start with https://');

    setBusy(true);
    setError('');
    const query = editing
      ? supabase.from('projects').update({ ...data, updated_at: new Date().toISOString() }).eq('id', project.id)
      : supabase.from('projects').insert(data);
    const { error: dbError } = await query;
    setBusy(false);
    if (dbError) return setError('Could not save the project. ' + dbError.message);
    onSaved();
  };

  return (
    <Modal visible={visible} transparent animationType='fade' onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.center} keyboardShouldPersistTaps='handled'>
          <Brutal shadow={8} bg={C.white} style={styles.card}>
            <View style={styles.head}>
              <Text style={styles.headText}>{editing ? 'Edit Project' : 'Add Project'}</Text>
              <Pressable onPress={onClose} style={styles.close} accessibilityLabel='Close'>
                <Feather name='x' size={18} color={C.black} />
              </Pressable>
            </View>
            <View style={styles.body}>
              <Field label='Project title' value={form.title} onChangeText={set('title')} placeholder='e.g. Weather App' />
              <Field
                label='Description' value={form.description} onChangeText={set('description')}
                placeholder='What it does and the tech used' multiline
              />
              <Field
                label='GitHub link' value={form.github_url} onChangeText={set('github_url')}
                placeholder='https://github.com/…' autoCapitalize='none' keyboardType='url'
              />
              <Field
                label='Live demo link' value={form.live_url} onChangeText={set('live_url')}
                placeholder='https://…' autoCapitalize='none' keyboardType='url'
              />
              <Notice text={error} />
              <View style={styles.actions}>
                <Button title='Cancel' variant='light' small onPress={onClose} />
                <Button
                  title={busy ? 'Saving…' : editing ? 'Save Changes' : 'Add Project'} small loading={busy} onPress={save}
                  icon={busy ? null : <Feather name={editing ? 'check' : 'plus'} size={14} color={C.black} />}
                />
              </View>
            </View>
          </Brutal>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,20,45,0.65)' },
  center: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 560 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.orange, borderBottomWidth: 3, borderColor: C.black, paddingHorizontal: 16, paddingVertical: 10 },
  headText: { fontFamily: F.xbold, fontSize: 16, letterSpacing: 1, textTransform: 'uppercase', color: C.black },
  close: { width: 32, height: 32, borderWidth: 2, borderColor: C.black, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 16, gap: 14 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap' },
});
