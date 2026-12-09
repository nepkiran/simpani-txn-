import './style.css';
export const metadata={title:'Simpani Youth Club | Transparency'};
export default function Layout({children}){return <html lang="ne"><body><header><a href="/">सिम्पानी युवा समूह <small>SIMPANI YOUTH CLUB</small></a><a href="/admin">Admin CMS</a></header><main>{children}</main><footer>सिम्पानी युवा समूह · पारदर्शिता र उत्तरदायित्व</footer></body></html>}
