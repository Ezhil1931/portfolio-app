import { useCallback, useEffect, useState } from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { Feather } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Badge, Brutal, Button, Loading, Notice, Screen, TitleBox } from '../../components/ui';
import ResumePreview from '../../components/ResumePreview';
import { C, F } from '../../theme';

const MAX_MB = 5;

// Read the picked file as bytes for supabase-js upload
async function readFile(uri) {
  if (Platform.OS === 'web') return (await fetch(uri)).arrayBuffer();
  return new File(uri).arrayBuffer();
}

export default function Resume() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [picked, setPicked] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [previewOpen, setPreviewOpen] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('resume').select('url, updated_at, is_active').eq('id', 1).maybeSingle();
    if (error) setMsg({ type: 'error', text: 'Could not load the resume. ' + error.message });
    setResume(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const pick = async () => {
    setMsg({ type: '', text: '' });
    const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true, multiple: false });
    if (result.canceled) return;
    const file = result.assets[0];
    if (file.size && file.size > MAX_MB * 1024 * 1024) {
      setMsg({ type: 'error', text: `The file is larger than ${MAX_MB} MB.` });
      return;
    }
    setPicked(file);
  };

  const upload = async () => {
    if (!picked) return;
    setBusy(true);
    setMsg({ type: '', text: '' });
    try {
      const bytes = await readFile(picked.uri);
      const path = `resume-${Date.now()}.pdf`;

      const { error: upError } = await supabase.storage
        .from('resume')
        .upload(path, bytes, { contentType: 'application/pdf', upsert: false });
      if (upError) throw upError;

      const { data: pub } = supabase.storage.from('resume').getPublicUrl(path);
      const { error: dbError } = await supabase
        .from('resume')
        .update({ url: pub.publicUrl, updated_at: new Date().toISOString(), is_active: true })
        .eq('id', 1);
      if (dbError) throw dbError;

      setPicked(null);
      setMsg({ type: 'success', text: 'Resume updated. The website now shows the new file.' });
      load();
    } catch (e) {
      setMsg({ type: 'error', text: 'Upload failed. ' + (e?.message || '') });
    } finally {
      setBusy(false);
    }
  };

  // Soft delete: hide/show the resume on the website
  const setActive = async (isActive) => {
    setBusy(true);
    const { error } = await supabase.from('resume').update({ is_active: isActive, updated_at: new Date().toISOString() }).eq('id', 1);
    setBusy(false);
    if (error) return setMsg({ type: 'error', text: 'Could not update. ' + error.message });
    setMsg({ type: 'success', text: isActive ? 'Resume is visible on the website again.' : 'Resume is hidden from the website.' });
    load();
  };

  const isLocal = resume?.url?.startsWith('/');

  return (
    <Screen>
      <View style={{ gap: 10 }}>
        <TitleBox num='03' title='Resume' />
        <Text style={styles.sub}>Upload a new PDF – the website’s “View Resume” updates instantly.</Text>
      </View>

      {loading ? <Loading text='Loading resume…' /> : (
        <Brutal shadow={6} innerStyle={styles.card}>
          <View style={styles.row}>
            <Text style={styles.cardTitle}>Current resume</Text>
            {resume && <Badge text={resume.is_active ? 'Live' : 'Hidden'} color={resume.is_active ? C.yellow : C.white} />}
          </View>
          <Text style={styles.url} numberOfLines={2}>{resume?.url || 'No resume set'}</Text>
          {resume?.updated_at && (
            <Text style={styles.meta}>Updated {new Date(resume.updated_at).toLocaleString()}</Text>
          )}
          <View style={styles.actions}>
            {resume?.url && (
              <Button
                small variant='yellow' title='Preview' disabled={isLocal} onPress={() => setPreviewOpen(true)}
                icon={<Feather name='eye' size={13} color={C.black} />}
              />
            )}
            {!isLocal && resume?.url && (
              <Button
                small variant='light' title='Open' onPress={() => Linking.openURL(resume.url)}
                icon={<Feather name='external-link' size={13} color={C.black} />}
              />
            )}
            {resume && (resume.is_active ? (
              <Button small variant='primary' title='Hide from site' disabled={busy} onPress={() => setActive(false)}
                icon={<Feather name='eye-off' size={13} color={C.black} />} />
            ) : (
              <Button small variant='yellow' title='Show on site' disabled={busy} onPress={() => setActive(true)}
                icon={<Feather name='eye' size={13} color={C.black} />} />
            ))}
          </View>
          {isLocal && (
            <Text style={styles.hint}>
              Preview is available after your first upload – the current resume is a file inside the website, which the app can’t open. Use “Upload &amp; Publish” below.
            </Text>
          )}
        </Brutal>
      )}

      <Brutal shadow={6} bg={C.white} innerStyle={styles.uploadCard}>
        <View style={styles.uploadHead}>
          <Feather name='upload' size={16} color={C.black} />
          <Text style={styles.uploadTitle}>Upload new resume</Text>
        </View>
        <View style={styles.uploadBody}>
          <Button
            variant='dark' title={picked ? 'Choose another PDF' : 'Choose PDF'} onPress={pick} disabled={busy}
            icon={<Feather name='file-plus' size={16} color={C.white} />}
          />
          {picked && (
            <View style={styles.file}>
              <Feather name='file-text' size={18} color={C.black} />
              <View style={{ flex: 1 }}>
                <Text style={styles.fileName} numberOfLines={1}>{picked.name}</Text>
                {picked.size ? <Text style={styles.fileSize}>{(picked.size / 1024).toFixed(0)} KB</Text> : null}
              </View>
            </View>
          )}
          <Notice text={msg.text} type={msg.type === 'success' ? 'success' : 'error'} />
          <Button
            title={busy ? 'Uploading…' : 'Upload & Publish'} onPress={upload} disabled={!picked} loading={busy}
            icon={busy ? null : <Feather name='check' size={16} color={C.black} />}
          />
          <Text style={styles.hint}>PDF only, up to {MAX_MB} MB.</Text>
        </View>
      </Brutal>

      {resume?.url && !isLocal && (
        <ResumePreview visible={previewOpen} url={resume.url} onClose={() => setPreviewOpen(false)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: { fontFamily: F.medium, fontSize: 13, color: C.black },
  card: { borderTopWidth: 8, borderTopColor: C.orange, padding: 16, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  cardTitle: { fontFamily: F.bold, fontSize: 16, color: C.yellow },
  url: { fontFamily: F.medium, fontSize: 13, color: C.white },
  meta: { fontFamily: F.regular, fontSize: 12, color: C.muted },
  hint: { fontFamily: F.regular, fontSize: 12, color: '#7a8aa3' },
  actions: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', marginTop: 6 },
  uploadCard: {},
  uploadHead: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.orange, borderBottomWidth: 3, borderColor: C.black, paddingHorizontal: 16, paddingVertical: 10 },
  uploadTitle: { fontFamily: F.xbold, fontSize: 15, letterSpacing: 1, textTransform: 'uppercase', color: C.black },
  uploadBody: { padding: 16, gap: 14 },
  file: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 2, borderColor: C.black, backgroundColor: '#fffde0', padding: 10 },
  fileName: { fontFamily: F.semi, fontSize: 14, color: C.black },
  fileSize: { fontFamily: F.regular, fontSize: 12, color: '#555' },
});
