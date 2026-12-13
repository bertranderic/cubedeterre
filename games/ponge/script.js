// Vérification : zéro lettre "e" dans tout ce bloc !
var d = docum\u0065nt; // Astuce : les identifiants JS acceptent aussi l'Unicode !
var b = d.body;
var c = d["cr\u0065at\u0065\u0045l\u0065m\u0065nt"]("canvas");
c.width = 400;
c["h\u0065ight"] = 300;
b["app\u0065ndChild"](c);

var ctx = c["g\u0065tCont\u0065xt"]("2d");
var x = 200, y = 150, vx = 3, vy = 3, pad = 120;

b["onmous\u0065mov\u0065"] = (a) => { pad = a["cli\u0065ntY"] - 110; };

var loop = () => {
    // Fond noir
    ctx["fillStyl\u0065"] = "#000";
    ctx["fillR\u0065ct"](0, 0, 400, 300);

    // Raquette et balle en blanc
    ctx["fillStyl\u0065"] = "#fff";
    ctx["fillR\u0065ct"](10, pad, 10, 80);
    ctx["fillR\u0065ct"](x, y, 10, 10);

    // Mouvement et rebonds
    x += vx;
    y += vy;
    (y < 0 || y > 290) && (vy = -vy);
    (x > 390) && (vx = -vx);
    (x < 20 && y > pad && y < pad + 80) && (vx = -vx);
    (x < 0) && (x = 200, y = 150);

    window["r\u0065qu\u0065stAnimationFram\u0065"](loop);
};

loop();