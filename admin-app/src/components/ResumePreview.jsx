import { useState } from 'react';
import { ActivityIndicator, Linking, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Feather } from '@expo/vector-icons';
import { C, F } from '../theme';

// Renders every page of the PDF with PDF.js (Android WebViews can't show PDFs on their own).
// Pinch to zoom is allowed by the viewport meta tag.
const viewerHtml = (url) => `<!doctype html>
<html><head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=4, user-scalable=yes" />
<style>
  html, body { margin: 0; background: #0a2f5e; }
  #pages { padding: 12px 10px 24px; }
  canvas { display: block; width: 100%; height: auto; margin: 0 auto 14px; background: #fff;
           border: 3px solid #000; box-shadow: 5px 5px 0 #000; box-sizing: border-box; }
  #msg { color: #fff; font: 14px sans-serif; text-align: center; padding: 40px 16px; }
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
</head><body>
<div id="msg">Loading resume…</div><div id="pages"></div>
<script>
  const send = (m) => window.ReactNativeWebView && window.ReactNativeWebView.postMessage(m);
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  pdfjsLib.getDocument(${JSON.stringify(url)}).promise.then(async (pdf) => {
    const box = document.getElementById('pages');
    const width = box.clientWidth;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: (width / base.width) * ratio });
      const canvas = document.createElement('canvas');
      canvas.width = vp.width; canvas.height = vp.height;
      box.appendChild(canvas);
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    }
    document.getElementById('msg').remove();
    send('loaded:' + pdf.numPages);
  }).catch((e) => {
    document.getElementById('msg').textContent = 'Could not load the resume.';
    send('error:' + e.message);
  });
</script>
</body></html>`;

export default function ResumePreview({ visible, url, onClose }) {
  const [pages, setPages] = useState(0);
  const [failed, setFailed] = useState(false);

  const onMessage = (e) => {
    const m = e.nativeEvent.data || '';
    if (m.startsWith('loaded:')) setPages(Number(m.split(':')[1]));
    if (m.startsWith('error:')) setFailed(true);
  };

  return (
    <Modal visible={visible} animationType='slide' onRequestClose={onClose} onShow={() => { setPages(0); setFailed(false); }}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.bar}>
          <Text style={styles.title}>Resume</Text>
          {pages > 0 && <Text style={styles.count}>{pages} {pages === 1 ? 'page' : 'pages'}</Text>}
          <View style={{ flex: 1 }} />
          <Pressable onPress={() => Linking.openURL(url)} style={[styles.icon, { backgroundColor: C.white }]} accessibilityLabel='Open in browser'>
            <Feather name='external-link' size={17} color={C.black} />
          </Pressable>
          <Pressable onPress={onClose} style={[styles.icon, { backgroundColor: C.black }]} accessibilityLabel='Close preview'>
            <Feather name='x' size={18} color={C.orange} />
          </Pressable>
        </View>

        {Platform.OS === 'web' ? (
          // The browser has its own PDF viewer
          <iframe src={url} title='Resume' style={{ flex: 1, border: 'none', width: '100%', height: '100%' }} />
        ) : (
          <WebView
            source={{ html: viewerHtml(url) }}
            originWhitelist={['*']}
            onMessage={onMessage}
            style={{ flex: 1, backgroundColor: C.navy2 }}
            startInLoadingState
            renderLoading={() => (
              <View style={styles.loading}><ActivityIndicator color={C.white} /></View>
            )}
          />
        )}

        {failed && (
          <View style={styles.fail}>
            <Text style={styles.failText}>Preview failed. Use the open-in-browser button above.</Text>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.orange },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: C.orange, borderBottomWidth: 3, borderColor: C.black },
  title: { fontFamily: F.xbold, fontSize: 16, letterSpacing: 1, textTransform: 'uppercase', color: C.black },
  count: { fontFamily: F.semi, fontSize: 12, color: C.black, borderWidth: 2, borderColor: C.black, backgroundColor: C.yellow, paddingHorizontal: 6, paddingVertical: 1 },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.black },
  loading: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: C.navy2 },
  fail: { position: 'absolute', left: 12, right: 12, bottom: 24, backgroundColor: C.errorBg, borderWidth: 2, borderColor: C.red, padding: 12 },
  failText: { fontFamily: F.semi, fontSize: 13, color: C.errorText },
});
