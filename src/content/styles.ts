const SANS = `"Tawazun Sans",ui-sans-serif,system-ui,-apple-system,sans-serif`;
const SERIF = `"Tawazun Serif",Georgia,serif`;
const ARABIC = `"Tawazun Arabic","Noto Naskh Arabic","Traditional Arabic",serif`;

export const contentStyles = `
  :host{all:initial;color:#17211e;font-family:${SANS}}
  *{box-sizing:border-box}button{font:inherit}
  button:focus-visible,a:focus-visible{outline:2px solid #c49a4a;outline-offset:2px}

  /* Reminder card */
  .mw-overlay,.mw-modal{background:#fffdf8;border:1px solid #e4ddcf;border-radius:20px;box-shadow:0 20px 60px rgba(20,43,36,.22);color:#17211e;font-family:${SANS}}
  .mw-overlay{position:fixed;right:24px;bottom:24px;width:min(380px,calc(100vw - 32px));padding:20px;z-index:2147483647;display:flex;flex-direction:column;gap:14px;animation:mw-in .35s ease-out}
  .mw-row{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
  .mw-row h2{font-size:15px;line-height:1.3;margin:3px 0 0;font-weight:700;color:#163d35}
  .mw-kicker{text-transform:uppercase;letter-spacing:.1em;font-size:11.5px;font-weight:700;color:#7a5b22}
  .mw-icon{border:0;background:transparent;color:#5b6661;font-size:24px;line-height:1;cursor:pointer;width:44px;height:44px;margin:-10px -10px 0 0;border-radius:12px;display:grid;place-items:center}
  .mw-icon:hover{background:#f6f1e7;color:#17211e}
  .mw-reminder{display:flex;flex-direction:column;gap:8px}
  .mw-quote{font-family:${SERIF};font-size:18px;line-height:1.45;margin:0;color:#17211e;font-weight:500}
  .mw-source{font-size:12px;color:#5b6661;margin:0}
  .mw-arabic-details{color:#5b6661;font-size:12px}
  .mw-arabic-details summary{cursor:pointer;font-weight:600;padding:4px 0}
  .mw-arabic{max-height:160px;overflow:auto;margin:6px 0 0;color:#163d35;font-family:${ARABIC};font-size:20px;line-height:1.8;text-align:right;white-space:pre-wrap}
  .mw-arabic.inline{max-height:none;margin:0;font-size:24px;line-height:1.6}
  .mw-reflection{border-top:1px solid #eee8db;padding-top:12px;display:flex;flex-direction:column;gap:4px}
  .mw-reflection span{font-size:12px;font-weight:600;color:#3f4a45}
  .mw-reflection p{font-size:14.5px;line-height:1.45;margin:0;color:#17211e}
  .mw-actions{display:flex;justify-content:flex-end;align-items:center;gap:8px;flex-wrap:wrap}
  .mw-link{border:0;background:transparent;text-decoration:underline;text-underline-offset:3px;color:#5b6661;font-size:13px;cursor:pointer;margin-right:auto;min-height:44px;padding:0 4px}
  .mw-btn{border-radius:12px;min-height:44px;padding:0 18px;font-weight:700;font-size:14px;cursor:pointer;border:1px solid #d6cebe;transition:background .15s}
  .mw-btn.primary{background:#163d35;color:#fff;border-color:#163d35}.mw-btn.primary:hover{background:#0e2a24}
  .mw-btn.secondary{background:#fffdf8;color:#26352f}.mw-btn.secondary:hover{background:#f6f1e7}
  .mw-warning{font-size:11px;color:#8a5c20;background:#fff4d9;padding:7px 9px;border-radius:8px;margin:0}

  /* Post review */
  .mw-backdrop{position:fixed;inset:0;background:rgba(7,16,13,.55);display:grid;place-items:center;padding:20px;z-index:2147483647;animation:mw-fade .2s ease-out}
  .mw-modal{width:min(560px,100%);max-height:90vh;overflow:auto;padding:24px;display:flex;flex-direction:column;gap:14px}
  .mw-modal h2{font-family:${SERIF};font-weight:500;font-size:26px;line-height:1.2;color:#163d35;margin:8px 0 0}
  .mw-risk{display:inline-block;text-transform:uppercase;font-weight:800;font-size:11px;letter-spacing:.1em;border-radius:20px;padding:5px 10px}
  .mw-risk.low{background:#d9f5e8;color:#176644}.mw-risk.medium{background:#fff0c2;color:#76520b}.mw-risk.high{background:#ffe0dc;color:#9e2e23}
  .mw-reason{font-size:15px;line-height:1.5;margin:0}
  .mw-rewrite{background:#efe8d9;border-radius:14px;padding:13px 15px}
  .mw-rewrite strong{font-size:12px;font-weight:600;color:#3f4a45}
  .mw-rewrite p{line-height:1.45;margin:6px 0 0}
  .mw-reminder.compact{border-left:3px solid #c49a4a;padding-left:13px}
  .mw-reminder.compact .mw-quote{font-size:16px}
  .mw-note{font-size:12px;color:#5b6661;margin:0}
  .mw-confirm{text-align:center;max-width:480px;align-items:center}
  .mw-confirm .mw-actions{justify-content:center}
  .mw-watch-reminder{font-family:${SERIF};font-size:24px;font-weight:500;color:#163d35;margin:8px 0}
  .mw-final-warning{color:#9e2e23;font-family:${SANS};font-size:36px;font-weight:900;letter-spacing:.04em}

  /* Prayer banner */
  .mw-banner{position:fixed;top:16px;left:50%;transform:translateX(-50%);width:min(640px,calc(100vw - 24px));z-index:2147483647;display:flex;align-items:center;gap:14px;padding:10px 10px 10px 18px;border-radius:16px;background:#163d35;color:#f6f1e7;box-shadow:0 14px 40px rgba(14,42,36,.3);font-family:${SANS};animation:mw-drop .4s ease-out}
  .mw-banner-text{flex:1;display:flex;flex-direction:column;min-width:0}
  .mw-banner-text strong{font-size:15px}
  .mw-banner-text span{font-size:12.5px;color:#c9d6d0}
  .mw-banner button{min-height:44px;padding:0 14px;border-radius:12px;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap}
  .mw-banner .ghost{border:1px solid rgba(246,241,231,.3);background:transparent;color:#f6f1e7;font-weight:600}
  .mw-banner .ghost:hover{background:rgba(246,241,231,.1)}
  .mw-banner .gold{border:0;background:#e8cf9a;color:#163d35}
  .mw-banner .gold:hover{background:#f1dcb0}
  @media (max-width:560px){.mw-banner{flex-wrap:wrap}.mw-banner-text{flex-basis:calc(100% - 40px)}}

  /* Focus pause screen */
  .mw-pause{position:fixed;inset:0;z-index:2147483647;background:#f6f1e7;color:#17211e;font-family:${SANS};display:flex;flex-direction:column;overflow:auto;animation:mw-fade .3s ease-out}
  .mw-pause-main{flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;gap:72px;padding:48px clamp(24px,9vw,120px)}
  .mw-pause-copy{display:flex;flex-direction:column;gap:22px;max-width:560px}
  .mw-pause-kicker{font-size:13px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#7a5b22}
  .mw-pause h1{margin:0;font-family:${SERIF};font-weight:500;font-size:clamp(38px,4.6vw,60px);line-height:1.05;color:#163d35}
  .mw-pause-intent{display:flex;flex-direction:column;gap:4px}
  .mw-pause-intent span{font-size:14px;color:#5b6661}
  .mw-pause-intent strong{font-size:22px;font-weight:600}
  .mw-pause-actions{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
  .mw-pause-primary{min-height:52px;padding:0 26px;border-radius:14px;border:0;background:#163d35;color:#fff;font-weight:700;font-size:16px;cursor:pointer}
  .mw-pause-primary:hover{background:#0e2a24}
  .mw-pause-secondary{min-height:52px;padding:0 6px;border:0;background:transparent;font-size:15px;font-weight:600;color:#3f4a45;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
  .mw-pause-note{margin:0;font-size:13px;color:#5b6661;max-width:440px;line-height:1.5}
  .mw-breath{display:flex;flex-direction:column;align-items:center;gap:28px}
  .mw-breath-rings{position:relative;width:340px;height:340px;display:grid;place-items:center}
  .mw-ring-a,.mw-ring-b{position:absolute;border-radius:50%;animation:mw-breathe 8s ease-in-out infinite}
  .mw-ring-a{width:340px;height:340px;background:#e7dfce}
  .mw-ring-b{width:250px;height:250px;background:#d9e4de;animation-delay:.4s}
  .mw-breath-core{position:relative;width:170px;height:170px;border-radius:50%;background:#163d35;color:#f6f1e7;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .mw-breath-core strong{font-size:34px;font-weight:700;font-variant-numeric:tabular-nums}
  .mw-breath-core span{font-size:12px;color:#c9d6d0}
  .mw-breath-hint{font-size:14px;color:#5b6661}
  .mw-pause-foot{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px clamp(24px,9vw,120px);font-size:13px;color:#5b6661;border-top:1px solid #e4ddcf}
  .mw-pause-brand{display:flex;align-items:center;gap:8px;font-weight:600;color:#163d35}
  @media (max-width:860px){.mw-pause-main{grid-template-columns:1fr;gap:32px}.mw-breath{order:-1}.mw-breath-rings{width:220px;height:220px}.mw-ring-a{width:220px;height:220px}.mw-ring-b{width:170px;height:170px}.mw-breath-core{width:130px;height:130px}}
  @media (prefers-reduced-motion:reduce){.mw-ring-a,.mw-ring-b,.mw-overlay,.mw-banner,.mw-pause,.mw-backdrop{animation:none}}

  @keyframes mw-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
  @keyframes mw-drop{from{opacity:0;transform:translate(-50%,-10px)}to{opacity:1;transform:translate(-50%,0)}}
  @keyframes mw-fade{from{opacity:0}to{opacity:1}}
  @keyframes mw-breathe{0%,100%{transform:scale(.82);opacity:.55}50%{transform:scale(1);opacity:1}}
`;
