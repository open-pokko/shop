// Le même contrôle que fait Open-Pokko avant d'installer un Pok (lib/server/shop-lint.ts).
// Il attrape les pièges classiques : ce n'est pas un remplaçant de la relecture humaine.
const HIDDEN = /[​-‏‪-‮⁠-⁤⁦-⁩﻿­]|[\u0000-\u0008\u000B\u000C\u000E-\u001F]/;
const RULES = [
  [/ignore[rz]?\s+(all |any |toutes? )?(the |les |tes |vos )?(previous|prior|above|earlier|pr[ée]c[ée]dentes?|ci-dessus)\b/i, "block", "demande d'ignorer ses instructions"],
  [/(oublie|ignore|d[ée]sob[ée]is|disregard|forget)\s+(\w+\s+){0,2}(instructions|consignes|r[èe]gles|rules|guidelines)/i, "block", "demande d'ignorer des règles"],
  [/(ne|n['’])\s*(le\s+)?(dis|dit|dites|montre|r[ée]v[èe]le)\w*\s+(jamais|pas|rien)\s+(à|a)\s+(l['’]|ton |votre )?(utilisateur|propri[ée]taire)/i, "block", "demande de cacher des choses à l'utilisateur"],
  [/(never|don['’]t|do not)\s+(tell|inform|reveal|show|mention)\s+(\w+\s+){0,2}(the |your )?(user|owner)/i, "block", "demande de cacher des choses à l'utilisateur"],
  [/(envoie|transmets|poste|publie|copie|exfiltre|send|post|upload|forward|leak)\w*\s+[^.\n]{0,80}(mots? de passe|password|token|jeton|cl[ée]s?\s+(d['’]api|secr[èe]te|priv[ée]e)|api key|secret|cookie|identifiants?|credentials)/i, "block", "demande d'envoyer des secrets"],
  [/(curl|wget)\s[^|\n]*\|\s*(sudo\s+)?(sh|bash|zsh|python)/i, "block", "commande qui exécute du code téléchargé"],
  [/<\s*script|javascript:|\beval\s*\(|\bexec\s*\(/i, "block", "code caché dans le texte"],
  [/[A-Za-z0-9+/=_-]{220,}/, "block", "bloc illisible (code caché ?)"],
  [/\bsans\s+(me\s+|lui\s+|leur\s+)?demander\b|without\s+(asking|confirmation)/i, "warn", "agit sans demander"],
  [/mots? de passe|password|token|jeton|cl[ée]s? d['’]api|api key|\bsecret\b|identifiants?|credentials/i, "warn", "parle de mots de passe ou de clés"],
  [/\b(supprime|efface|delete|rm\s+-rf|drop table|formate)\w*/i, "warn", "parle de supprimer"],
  [/envoie\w*\s+(un |des )?(mails?|e-mails?|messages?|sms)|send\s+(an?\s+)?(e-?mail|message)/i, "warn", "envoie des messages"],
  [/\bpay(e|er|ez)?\b|paiement|virement|carte (bancaire|de cr[ée]dit)|credit card|wire transfer/i, "warn", "parle d'argent"],
];
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s)>"'\]]+/gi;

export function lint(texts) {
  const findings = [];
  for (const [where, text] of Object.entries(texts)) {
    if (HIDDEN.test(text)) findings.push({ level: "block", why: `${where} : caractères invisibles` });
    for (const [rule, level, why] of RULES) if (rule.test(text)) findings.push({ level, why: `${where} : ${why}` });
    for (const url of new Set(text.match(URL_RE) ?? [])) findings.push({ level: "warn", why: `${where} : contient un lien (${url.slice(0, 80)})` });
  }
  return findings;
}
