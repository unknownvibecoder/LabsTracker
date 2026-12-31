/** Kỹ thuật (tag) nào thuộc mảng nào. Dùng cho danh mục có sẵn và khi người dùng gõ tag. */
const RULES: [moduleId: string, pattern: RegExp][] = [
  [
    "web",
    /\bsqli?\b|sql injection|nosql|xss|cross-site|csrf|ssrf|ssti|template injection|xxe|xml external|\blfi\b|\brfi\b|file inclusion|file upload|command injection|path traversal|deserialization|idor|\bjwt\b|json web token|graphql|wordpress|xml-rpc|web ?shell|clickjacking|\bcors\b|oauth|php|laravel|flask|rails|tomcat|api fuzzing|log4shell|execute-after-redirect|type juggling|cve \((strapi|drupal|gitlab|bludit|umbraco|gym|opennetadmin|cms|magento|seeddms|moodle|cutenews|nostromo|webmin|prtg)/i,
  ],
  [
    "network",
    /\bsmb\b|samba|\bftp\b|proftpd|\bsnmp\b|\bdns\b|\bnfs\b|\bldap\b|\bsmtp\b|postfix|port forwarding|pivoting|tunnel|redis|firewall|null session|eternalblue|wireshark/i,
  ],
  [
    "ad",
    /active directory|kerbero|kerbrute|kerberoast|as-?rep|bloodhound|dcsync|\bgpo\b|\bgpp\b|golden ticket|\bntlm\b|domain controller|azure ad|managed service account|password spraying/i,
  ],
  [
    "privesc",
    /\bsuid\b|\bsgid\b|\bsudo\b|\bcron|capabilities|privilege escalation|privesc|gtfobins|path injection|printnightmare|polkit|systemd timer|library hijacking|upstart|token impersonation|potato/i,
  ],
  ["reversing", /reverse engineering|reversing|binary analysis|ghidra|webassembly|decompil/i],
  ["pwn", /buffer overflow|stack overflow|\bbof\b|\brop\b|ret2|format string|heap|shellcode/i],
  ["crypto", /\brsa\b|\baes\b|\bxor\b|cipher|cryptograph|known-plaintext|\bpgp\b|rot13|hash crack/i],
  ["forensics", /forensic|\bpcap\b|memory dump|volatility|stegano|log files|metadata|alternate data streams|threat hunting/i],
  ["osint", /\bosint\b|geolocation|\bexif\b/i],
];

export function suggestModules(tags: string[]): string[] {
  return RULES.filter(([, pattern]) => tags.some((tag) => pattern.test(tag))).map(([id]) => id);
}
