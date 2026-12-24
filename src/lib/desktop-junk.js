// What the four silly icons on the System alert desktop open.

export const FINGER = String.raw`
            .-.
            | |
            |_|
            | |
            | |
         .-.|_|.-.
      .-.| || || |.-.
      | || || || || |
   .-.|_||_||_||_|| |
   \ \|             |
    \ '             |
     \              |
      \            /
       '.        .'
        |        |
        |________|`.slice(1);

export const BIN = [
	['big-booty-charmander.png', '69 KB'],
	['feet_pics_FINAL_final2.zip', '4.2 MB'],
	['shirtless-lawn-gnomes-2009.jpg', '812 KB'],
	['hot_singles_in_your_terminal.exe', '1.3 MB'],
	['me_in_the_shower_(singing).mp3', '3.1 MB'],
	['thicc-dragons-calendar.pdf', '12 MB'],
	['naughty_semicolons.js', '2 KB'],
	['sexy-spreadsheet-XXL.xlsx', '420 KB'],
	['grandpas_speedo_collection.gif', '7.7 MB'],
	['butt-dial-recordings.wav', '88 MB'],
	['nude_molerat_(nature_homework).png', '640 KB'],
	['wet-n-wild-otters-uncut.avi', '700 MB'],
	['do_not_open_mom.txt', '0 KB'],
	['spank-the-printer.bat', '1 KB'],
	['definitely_taxes.mov', '1.9 GB'],
];
export const binFile = () => {
	const wide = Math.max(...BIN.map(([name]) => name.length)) + 2;
	return `${BIN.map(([name, size]) => name.padEnd(wide) + size).join('\n')}\n\n${BIN.length} items. You can empty the bin,\nbut not your conscience.`;
};

// An ordinary orange tabby on a sofa. The page blurs it beyond recognition.
export const CAT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice">
<rect width="320" height="220" fill="#54708a"/><rect y="150" width="320" height="70" fill="#7b3f58"/>
<path d="M225 165q60-10 50-70" stroke="#e8842a" stroke-width="20" fill="none" stroke-linecap="round"/>
<ellipse cx="165" cy="150" rx="78" ry="50" fill="#f0922f"/><ellipse cx="150" cy="168" rx="40" ry="28" fill="#fbe3c4"/>
<path d="M190 108l12 30M212 114l8 28M170 102l8 28" stroke="#b9591a" stroke-width="9"/>
<path d="M72 62l8-44 32 26zM168 62l-8-44-32 26z" fill="#e8842a"/>
<ellipse cx="120" cy="80" rx="52" ry="44" fill="#f0922f"/><ellipse cx="120" cy="98" rx="24" ry="17" fill="#fbe3c4"/>
<path d="M120 40v20M104 43l4 17M136 43l-4 17" stroke="#b9591a" stroke-width="7"/>
<circle cx="100" cy="76" r="9" fill="#2c3a12"/><circle cx="140" cy="76" r="9" fill="#2c3a12"/><path d="M114 90h12l-6 7z" fill="#d86a78"/></svg>`;
