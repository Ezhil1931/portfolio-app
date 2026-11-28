import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Feather } from '@expo/vector-icons';
import { C, F } from '../theme';

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2;
const FILE_NAME = 'Ezhil-Arasan-Resume.pdf';

// Supabase Storage forces a download with ?download=<name> (same as the website)
const downloadUrl = (url) =>
  url.includes('/storage/v1/object/public/') ? `${url}?download=${FILE_NAME}` : url;

// PDF.js page renderer (Android WebViews can't display PDFs on their own).
// React Native drives it with window.show(page, zoom), like the website viewer.
const viewerHtml = (url) => `<!doctype html>
<html><head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<style>
  html, body { margin: 0; height: 100%; background: #0a2f5e; }
  #wrap { height: 100%; overflow: auto; -webkit-overflow-scrolling: touch; }
  #page { padding: 14px 10px 28px; width: max-content; min-width: 100%; box-sizing: border-box; }
  canvas { display: block; margin: 0 auto; background: #fff; border: 3px solid #000;
           box-shadow: 5px 5px 0 #000; }
  #msg { color: #fff; font: 14px sans-serif; text-align: center; padding: 40px 16px; }
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
</head><body>
<div id="wrap"><div id="msg">Loading resume…</div><div id="page"></div></div>
<script>
  const send = (m) => window.ReactNativeWebView && window.ReactNativeWebView.postMessage(m);
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  let doc = null, task = null;
  const box = document.getElementById('page');
  const canvas = document.createElement('canvas');

  window.show = async (n, zoom) => {
    if (!doc) return;
    if (task) { try { task.cancel(); } catch (e) {} }
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const fit = Math.min(document.getElementById('wrap').clientWidth - 26, 820) / base.width;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    const vp = page.getViewport({ scale: fit * zoom * ratio });
    canvas.width = vp.width; canvas.height = vp.height;
    canvas.style.width = (vp.width / ratio) + 'px';
    canvas.style.height = (vp.height / ratio) + 'px';
    if (!canvas.parentNode) box.appendChild(canvas);
    task = page.render({ canvasContext: canvas.getContext('2d'), viewport: vp });
    try { await task.promise; } catch (e) { /* cancelled by a newer render */ }
    document.getElementById('wrap').scrollTo(0, 0);
  };

  pdfjsLib.getDocument(${JSON.stringify(url)}).promise.then(async (pdf) => {
    doc = pdf;
    document.getElementById('msg').remove();
    await window.show(1, 1);
    send('loaded:' + pdf.numPages);
  }).catch((e) => {
    document.getElementById('msg').textContent = 'Could not load the resume.';
    send('error:' + e.message);
  });
</script>
</body></html>`;

function IconBtn({ name, onPress, disabled, label, dark }) {
  return (
    <Pressable
      onPress={onPress} disabled={disabled} accessibilityLabel={label}
      style={({ pressed }) => [
        styles.icon,
        dark && styles.iconDark,
        pressed && !disabled && styles.iconPressed,
        disabled && { opacity: 0.4 },
      ]}
    >
      <Feather name={name} size={17} color={dark ? C.orange : C.black} />
    </Pressable>
  );
}

export default function ResumePreview({ visible, url, onClose }) {
  const web = useRef(null);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [failed, setFailed] = useState(false);
  const isWeb = Platform.OS === 'web';

  // Re-render the page whenever the page number or zoom changes
  useEffect(() => {
    if (pages > 0) web.current?.injectJavaScript(`window.show(${page}, ${zoom}); true;`);
  }, [page, zoom, pages]);

  const reset = () => { setPages(0); setPage(1); setZoom(1); setFailed(false); };

  const onMessage = (e) => {
    const m = e.nativeEvent.data || '';
    if (m.startsWith('loaded:')) setPages(Number(m.split(':')[1]));
    if (m.startsWith('error:')) setFailed(true);
  };

  const zoomBy = (d) => setZoom((z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +(z + d).toFixed(1))));

  return (
    <Modal visible={visible} animationType='slide' onRequestClose={onClose} onShow={reset}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {/* Toolbar – same layout as the website's mobile viewer */}
        <View style={styles.toolbar}>
          <View style={styles.row}>
            <Text style={styles.title}>Resume</Text>
            <View style={styles.group}>
              <Pressable
                onPress={() => Linking.openURL(downloadUrl(url))} accessibilityLabel='Download'
                style={({ pressed }) => [styles.icon, styles.download, pressed && styles.iconPressed]}
              >
                <Feather name='download' size={17} color={C.black} />
              </Pressable>
              <IconBtn name='x' label='Close' dark onPress={onClose} />
            </View>
          </View>

          {!isWeb && (
            <View style={[styles.row, styles.row2]}>
              <View style={styles.group}>
                <IconBtn name='chevron-left' label='Previous page' disabled={page <= 1} onPress={() => setPage((p) => p - 1)} />
                <Text style={styles.count}>{pages ? `${page} / ${pages}` : '– / –'}</Text>
                <IconBtn name='chevron-right' label='Next page' disabled={!pages || page >= pages} onPress={() => setPage((p) => p + 1)} />
              </View>
              <View style={styles.group}>
                <IconBtn name='zoom-out' label='Zoom out' disabled={zoom <= MIN_ZOOM} onPress={() => zoomBy(-0.2)} />
                <Text style={styles.count}>{Math.round(zoom * 100)}%</Text>
                <IconBtn name='zoom-in' label='Zoom in' disabled={zoom >= MAX_ZOOM} onPress={() => zoomBy(0.2)} />
              </View>
            </View>
          )}
        </View>

        {isWeb ? (
          // In a desktop browser the built-in PDF viewer is used
          <iframe src={url} title='Resume' style={{ flex: 1, border: 'none', width: '100%', height: '100%' }} />
        ) : (
          <WebView
            ref={web}
            source={{ html: viewerHtml(url) }}
            originWhitelist={['*']}
            onMessage={onMessage}
            style={{ flex: 1, backgroundColor: C.navy2 }}
            startInLoadingState
            renderLoading={() => (
              <View style={styles.loading}>
                <ActivityIndicator color={C.orange} />
                <Text style={styles.loadingText}>Loading resume…</Text>
              </View>
            )}
          />
        )}

        {failed && (
          <View style={styles.fail}>
            <Text style={styles.failText}>Could not load the resume. Use the download button above instead.</Text>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.orange },
  toolbar: { backgroundColor: C.orange, borderBottomWidth: 3, borderColor: C.black, paddingHorizontal: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  row2: { borderTopWidth: 2, borderTopColor: C.black },
  group: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontFamily: F.xbold, fontSize: 16, letterSpacing: 1, textTransform: 'uppercase', color: C.black },
  count: { minWidth: 48, textAlign: 'center', fontFamily: F.bold, fontSize: 13, color: C.black },
  icon: {
    width: 36, height: 36, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.white, borderWidth: 2, borderColor: C.black,
    // hard shadow like the website buttons
    shadowColor: C.black, shadowOffset: { width: 2, height: 2 }, shadowOpacity: 1, shadowRadius: 0, elevation: 0,
    borderRightWidth: 4, borderBottomWidth: 4,
  },
  iconPressed: { borderRightWidth: 2, borderBottomWidth: 2, transform: [{ translateX: 1 }, { translateY: 1 }] },
  iconDark: { backgroundColor: C.black },
  download: { backgroundColor: C.yellow },
  loading: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: C.navy2 },
  loadingText: { fontFamily: F.medium, fontSize: 14, color: C.white },
  fail: { position: 'absolute', left: 12, right: 12, bottom: 24, backgroundColor: C.errorBg, borderWidth: 2, borderColor: C.red, padding: 12 },
  failText: { fontFamily: F.semi, fontSize: 13, color: C.errorText },
});
