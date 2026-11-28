// Web: the browser's own localStorage
export default typeof window !== 'undefined' ? window.localStorage : undefined;
