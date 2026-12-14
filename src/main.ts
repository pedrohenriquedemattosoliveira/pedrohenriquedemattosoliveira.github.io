import './assets/main.css'

// Deixa o navegador pintar a casca estática (nome) antes de avaliar o aplicativo.
requestAnimationFrame(() => setTimeout(() => void import('./boot'), 0))
