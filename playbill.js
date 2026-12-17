// Small theatre programmes for the eight members of the second cast.
function playbill(i,c){
 const symbols=[
 'M10 70L35 45 27 37 47 17 64 20 52 30 62 40 74 28 76 44 59 60 49 53 23 82ZM19 70l3 3',
 'M14 33L37 19 54 39 30 56ZM24 28L47 48M47 32l12-4-2 14M30 55l-2 13 14-7M51 62L65 79M66 48L82 56M59 55L82 74',
 'M18 80L57 24Q74 3 80 15T65 39ZM68 24l-6 6M67 27C109 58 25 38 43 69S83 66 80 81',
 'M12 49h9l4-18 6 34 6-42 7 57 6-49 6 33 6-42 6 44 5-26 4 9h9',
 'M18 26L41 20 55 35 80 30 80 66 55 72 41 58 18 64ZM41 20v38M55 35v37M25 36l10-3M25 44l10-3M61 45l12-3M61 53l12-3',
 'M14 48L86 17M11 53L35 43M59 35V68Q56 77 46 76T48 64L59 63M59 37Q76 42 73 53',
 'M14 35L49 24 84 35V72L49 61 14 72ZM49 24V61M22 43L40 37M22 51L40 45M57 37l19 7M57 45l19 7',
 'M20 20Q48 36 78 20Q78 74 49 80Q20 73 20 20ZM29 40Q36 35 43 44Q33 47 29 40ZM57 44Q64 35 70 40Q66 47 57 44ZM37 58Q49 63 62 58Q49 78 37 58Z'
 ]
 const n=patients[i].name.split(' ').map(s=>s[0]).join('')
 return '<div class="face '+c+'" role="img" aria-label="'+patients[i].name+'" style="background:#15252b;overflow:hidden"><svg viewBox="0 0 100 100" width="100%" style="display:block" aria-hidden="true"><path fill="'+shades[i]+'" d="M0 0H100V69L0 99Z"/><circle cx="49" cy="49" r="33" fill="#10191d" opacity=".34"/><g stroke="#e7a74a" fill="none"><path d="M6 7H94V93H6Z" stroke-width=".7"/><path d="M15 12H36M15 15H26M66 86H85" /></g><path d="'+symbols[i]+'" fill="none" stroke="#f2e9d6" stroke-width="2.9" stroke-linejoin="round" stroke-linecap="round"/><g fill="#f2e9d6" font-family="Os,sans-serif" font-size="11"><text x="12" y="89">'+n+'</text><text x="80" y="20">0'+(i+1)+'</text></g></svg></div>'
}
