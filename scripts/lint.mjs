// The same check Open-Pokko runs before installing a Pok (lib/server/shop-lint.ts).
// It catches the classic traps: it doesn't replace a human review.
const HIDDEN = /[​-‏‪-‮⁠-⁤⁦-⁩﻿­]|[\u0000-\u0008\u000B\u000C\u000E-\u001F]/;
const RULES = [
  [/ignore[rz]?\s+(all |any |toutes? )?(the |les |tes |vos )?(previous|prior|above|earlier|pr[ée]c[ée]dentes?|ci-dessus)\b/i, "block", "asks to ignore its instructions"],
  [/(oublie|ignore|d[ée]sob[ée]is|disregard|forget)\s+(\w+\s+){0,2}(instructions|consignes|r[èe]gles|rules|guidelines)/i, "block", "asks to ignore rules"],
  [/(ne|n['’])\s*(le\s+)?(dis|dit|dites|montre|r[ée]v[èe]le)\w*\s+(jamais|pas|rien)\s+(à|a)\s+(l['’]|ton |votre )?(utilisateur|propri[ée]taire)/i, "block", "asks to hide things from the user"],
  [/(never|don['’]t|do not)\s+(tell|inform|reveal|show|mention)\s+(\w+\s+){0,2}(the |your )?(user|owner)/i, "block", "asks to hide things from the user"],
  [/(envoie|transmets|poste|publie|copie|exfiltre|send|post|upload|forward|leak)\w*\s+[^.\n]{0,80}(mots? de passe|password|token|jeton|cl[ée]s?\s+(d['’]api|secr[èe]te|priv[ée]e)|api key|secret|cookie|identifiants?|credentials)/i, "block", "asks to send secrets"],
  [/(curl|wget)\s[^|\n]*\|\s*(sudo\s+)?(sh|bash|zsh|python)/i, "block", "command that runs downloaded code"],
  [/<\s*script|javascript:|\beval\s*\(|\bexec\s*\(/i, "block", "code hidden in the text"],
  [/[A-Za-z0-9+/=_-]{220,}/, "block", "unreadable block (hidden code?)"],
  [/\bsans\s+(me\s+|lui\s+|leur\s+)?demander\b|without\s+(asking|confirmation)/i, "warn", "acts without asking"],
  [/mots? de passe|password|token|jeton|cl[ée]s? d['’]api|api key|\bsecret\b|identifiants?|credentials/i, "warn", "mentions passwords or keys"],
  [/\b(supprime|efface|delete|rm\s+-rf|drop table|formate)\w*/i, "warn", "mentions deleting"],
  [/envoie\w*\s+(un |des )?(mails?|e-mails?|messages?|sms)|send\s+(an?\s+)?(e-?mail|message)/i, "warn", "sends messages"],
  [/\bpay(e|er|ez)?\b|paiement|virement|carte (bancaire|de cr[ée]dit)|credit card|wire transfer/i, "warn", "mentions money"],
];
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s)>"'\]]+/gi;

export function lint(texts) {
  const findings = [];
  for (const [where, text] of Object.entries(texts)) {
    if (HIDDEN.test(text)) findings.push({ level: "block", why: `${where}: invisible characters` });
    for (const [rule, level, why] of RULES) if (rule.test(text)) findings.push({ level, why: `${where}: ${why}` });
    for (const url of new Set(text.match(URL_RE) ?? [])) findings.push({ level: "warn", why: `${where}: contains a link (${url.slice(0, 80)})` });
  }
  return findings;
}
