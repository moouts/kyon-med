# Gera as ilustrações da Documentação (640 × 280, flat, animadas) em claro e escuro.
import os, random

OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT + '/escuro', exist_ok=True)

CLARO = dict(bg='#EEF1F8', deco='#E2E7F2', card='#FFFFFF', line='#D8DADE', line2='#E7EBF3', lineDk='#B9C0CF',
             blue='#0064FF', blueDk='#0042AD', blueT='#E5EEFF', ink='#111315', qr='#1F2937',
             green='#1FA855', greenT='#DDF5E6', amber='#E39A0B', amberT='#FDF0D5', red='#E5484D', redT='#FDE3E4',
             purple='#7C5CFF', purpleT='#EEE9FF', video='#D6E2FA', skin='#E8B48F', hair='#2B2F3A', self='#1F2A44', white='#FFFFFF')
ESCURO = dict(bg='#1B2338', deco='#202A42', card='#222B45', line='#34405F', line2='#2A3452', lineDk='#46527A',
              blue='#3A86FF', blueDk='#1F5FD6', blueT='#22345E', ink='#0B1020', qr='#DCE2F2',
              green='#2FBF71', greenT='#1C3B2E', amber='#F5B13D', amberT='#3B3220', red='#F06A6E', redT='#3E2228',
              purple='#9B82FF', purpleT='#2C2650', video='#24335A', skin='#D9A07C', hair='#1A1D26', self='#0B1020', white='#FFFFFF')

CSS = '''<style>
.f{animation:flutua 4s ease-in-out infinite}
.f2{animation:flutua 4s ease-in-out -2s infinite}
.b{transform-box:fill-box;transform-origin:center;animation:brilha 2.4s ease-in-out infinite}
.b2{animation-delay:-1.2s}.b3{animation-delay:-.6s}
.l{transform-box:fill-box;transform-origin:left center;animation:escreve 3.6s ease-in-out infinite}
.d1{animation-delay:-.4s}.d2{animation-delay:-.8s}.d3{animation-delay:-1.2s}.d4{animation-delay:-1.6s}.d5{animation-delay:-2s}
.p{transform-box:fill-box;transform-origin:center;animation:pulsa 2.4s ease-in-out infinite}
.pisca{animation:pisca 1.2s steps(1) infinite}
.tr{stroke-dasharray:4 6;animation:tracejado 1.2s linear infinite}
.scan{animation:scan 2.4s ease-in-out infinite alternate}
.gira{transform-box:view-box;animation:gira 6s linear infinite}
.gira2{transform-box:view-box;animation:gira 36s linear infinite}
.pula{transform-box:fill-box;transform-origin:center;animation:pula 1.2s ease-in-out infinite}
.onda{transform-box:fill-box;transform-origin:center bottom;animation:onda 1s ease-in-out infinite}
.acende{animation:acende 2.4s ease-in-out infinite}
.assina{stroke-dasharray:160;animation:assina 4s ease-in-out infinite}
.marca{stroke-dasharray:20;animation:marca 4s ease-in-out infinite}
.caixa{animation:caixa 4s ease-in-out infinite}
@keyframes flutua{50%{transform:translateY(-5px)}}
@keyframes brilha{0%,100%{opacity:.25;transform:scale(.55)}50%{opacity:1;transform:scale(1)}}
@keyframes escreve{0%,100%{transform:scaleX(1)}45%{transform:scaleX(.7)}}
@keyframes pulsa{50%{transform:scale(1.07)}}
@keyframes pisca{50%{opacity:.2}}
@keyframes tracejado{to{stroke-dashoffset:-20}}
@keyframes scan{from{transform:translateY(0)}to{transform:translateY(62px)}}
@keyframes gira{to{transform:rotate(360deg)}}
@keyframes pula{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}
@keyframes onda{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}
@keyframes acende{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes assina{0%{stroke-dashoffset:160}55%,85%{stroke-dashoffset:0}100%{stroke-dashoffset:-160}}
@keyframes marca{0%,25%{stroke-dashoffset:20}45%,85%{stroke-dashoffset:0}100%{stroke-dashoffset:20}}
@keyframes caixa{0%,20%{opacity:0}35%,85%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>'''


def brilho(cx, cy, r, cls='b', cor='{blue}'):
    return (f'<path class="{cls}" d="M{cx} {cy - r}q0 {r} {r} {r}q-{r} 0-{r} {r}q0-{r}-{r}-{r}q{r} 0 {r}-{r}z" fill="{cor}"/>')


def fundo():
    return ('<rect width="640" height="280" fill="{bg}"/>'
            '<circle cx="70" cy="250" r="96" fill="{deco}"/><circle cx="590" cy="30" r="80" fill="{deco}"/>')


def qr_defs():
    random.seed(7)
    n, c = 17, 6
    cel = []
    def finder(x, y):
        return (f'<rect x="{x*c}" y="{y*c}" width="{7*c}" height="{7*c}" rx="8" fill="{{qr}}"/>'
                f'<rect x="{x*c+c}" y="{y*c+c}" width="{5*c}" height="{5*c}" rx="5" fill="{{card}}"/>'
                f'<rect x="{x*c+2*c}" y="{y*c+2*c}" width="{3*c}" height="{3*c}" rx="3" fill="{{qr}}"/>')
    for i in range(n):
        for j in range(n):
            if (i < 8 and j < 8) or (i < 8 and j >= n - 8) or (i >= n - 8 and j < 8):
                continue
            if random.random() < .5:
                cel.append(f'<rect x="{j*c+1}" y="{i*c+1}" width="{c-2}" height="{c-2}" rx="1.5" fill="{{qr}}"/>')
    return '<defs><g id="qr">' + finder(0, 0) + finder(10, 0) + finder(0, 10) + ''.join(cel) + '</g></defs>'


def conexao():
    return (qr_defs() + fundo() + brilho(96, 70, 10) + brilho(560, 214, 8, 'b b2') + brilho(118, 206, 6, 'b b3') +
            '<path class="tr" d="M318 48Q372 6 430 36" stroke="{blue}" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round"/>'
            '<g class="f">'
            '<rect x="130" y="48" width="250" height="184" rx="18" fill="{card}"/>'
            '<circle cx="156" cy="74" r="10" fill="{green}"/><path d="M151 74.5l3.5 3.5 6.5-7" stroke="{white}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
            '<rect x="174" y="69" width="86" height="10" rx="5" fill="{lineDk}"/>'
            '<use href="#qr" transform="translate(150 100) scale(.96)"/>'
            '<rect class="l" x="268" y="108" width="92" height="8" rx="4" fill="{line}"/>'
            '<rect class="l d1" x="268" y="124" width="72" height="8" rx="4" fill="{line}"/>'
            '<rect class="l d2" x="268" y="140" width="82" height="8" rx="4" fill="{line}"/>'
            '<rect class="p" x="268" y="186" width="92" height="26" rx="13" fill="{blue}"/>'
            '<rect x="288" y="196" width="52" height="6" rx="3" fill="{white}" fill-opacity=".9"/>'
            '</g>'
            '<g class="f2">'
            '<rect x="410" y="38" width="112" height="208" rx="24" fill="{ink}"/>'
            '<rect x="418" y="48" width="96" height="188" rx="18" fill="{card}"/>'
            '<rect x="450" y="56" width="32" height="6" rx="3" fill="{ink}"/>'
            '<use href="#qr" transform="translate(437 100) scale(.56)"/>'
            '<path d="M428 104v-10h10M494 94h10v10M504 158v10h-10M438 168h-10v-10" stroke="{blue}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
            '<rect class="scan" x="430" y="98" width="72" height="3" rx="1.5" fill="{blue}"/>'
            '<rect x="436" y="188" width="60" height="8" rx="4" fill="{line}"/>'
            '<rect x="446" y="204" width="40" height="8" rx="4" fill="{line2}"/>'
            '</g>'
            '<g class="p"><circle cx="520" cy="52" r="17" fill="{green}"/>'
            '<path d="M512 52.5l5.5 5.5 10-10.5" stroke="{white}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>')


def agente():
    rows = ''
    tons = [('blueT', 'blue'), ('greenT', 'green'), ('amberT', 'amber'), ('purpleT', 'purple')]
    larg = [150, 120, 168, 104]
    for i, ((t, s), w) in enumerate(zip(tons, larg)):
        y = 112 + i * 32
        rows += (f'<rect x="170" y="{y}" width="24" height="24" rx="8" fill="{{{t}}}"/>'
                 f'<circle cx="182" cy="{y+12}" r="5" fill="{{{s}}}"/>'
                 f'<rect class="l d{i+1}" x="206" y="{y+8}" width="{w}" height="8" rx="4" fill="{{line}}"/>')
    return (fundo() + brilho(94, 64, 10) + brilho(572, 222, 8, 'b b2') + brilho(612, 110, 6, 'b b3') +
            '<g class="f" transform="rotate(-8 92 186)"><rect x="62" y="146" width="62" height="80" rx="12" fill="{card}"/>'
            '<rect x="74" y="160" width="30" height="7" rx="3.5" fill="{blue}"/><rect x="74" y="176" width="38" height="6" rx="3" fill="{line}"/>'
            '<rect x="74" y="188" width="30" height="6" rx="3" fill="{line}"/><rect x="74" y="200" width="34" height="6" rx="3" fill="{line}"/></g>'
            '<g class="f">'
            '<rect x="150" y="36" width="290" height="210" rx="18" fill="{card}"/>'
            '<rect x="170" y="56" width="38" height="38" rx="12" fill="{blueT}"/>' + brilho(189, 75, 11) +
            '<rect x="220" y="62" width="112" height="10" rx="5" fill="{lineDk}"/>'
            '<rect x="220" y="80" width="72" height="8" rx="4" fill="{line2}"/>' + rows +
            '<rect class="pisca" x="314" y="208" width="2.5" height="16" rx="1.25" fill="{blue}"/>'
            '</g>'
            '<g class="f2">'
            '<circle cx="492" cy="92" r="34" fill="{blue}"/>' + brilho(492, 92, 16, 'p', '{white}') +
            brilho(510, 72, 5, 'b b2', '{white}') +
            '<rect x="440" y="140" width="132" height="48" rx="16" fill="{card}"/>'
            '<rect x="456" y="154" width="84" height="7" rx="3.5" fill="{line}"/>'
            '<rect x="456" y="168" width="56" height="7" rx="3.5" fill="{line2}"/>'
            '</g>')


def fila():
    linhas = ''
    av = [('purpleT', 'purple', 'amberT', 'amber'), ('greenT', 'green', 'blueT', 'blue'), ('amberT', 'amber', 'greenT', 'green')]
    for i, (at, af, bt, bf) in enumerate(av):
        y = 82 + i * 54
        if i == 0:
            linhas += f'<rect class="acende" x="130" y="{y+3}" width="310" height="46" rx="12" fill="{{blueT}}"/>'
        if i:
            linhas += f'<rect x="142" y="{y-2}" width="286" height="1.5" fill="{{line2}}"/>'
        linhas += (f'<circle cx="164" cy="{y+26}" r="17" fill="{{{at}}}"/>'
                   f'<rect x="156" y="{y+22}" width="16" height="8" rx="4" fill="{{{af}}}" fill-opacity=".7"/>'
                   f'<circle cx="177" cy="{y+39}" r="6.5" fill="{{green}}" stroke="{{card}}" stroke-width="2"/>'
                   f'<rect x="192" y="{y+15}" width="{96 - i*12}" height="9" rx="4.5" fill="{{lineDk}}"/>'
                   f'<rect class="l d{i+1}" x="192" y="{y+31}" width="{118 - i*16}" height="7" rx="3.5" fill="{{line}}"/>'
                   f'<rect x="326" y="{y+17}" width="50" height="18" rx="6" fill="{{{bt}}}"/>'
                   f'<circle cx="336" cy="{y+26}" r="3.5" fill="{{{bf}}}"/><rect x="344" y="{y+23}" width="24" height="6" rx="3" fill="{{{bf}}}" fill-opacity=".8"/>')
    return (fundo() + brilho(600, 236, 8) + brilho(96, 70, 9, 'b b2') + brilho(546, 160, 5, 'b b3') +
            '<g class="f2"><rect x="44" y="160" width="70" height="38" rx="16" fill="{card}"/>'
            '<circle class="pula" cx="64" cy="179" r="4" fill="{blue}"/><circle class="pula d1" cx="79" cy="179" r="4" fill="{blue}"/><circle class="pula d2" cx="94" cy="179" r="4" fill="{blue}"/></g>'
            '<g class="f">'
            '<rect x="120" y="34" width="330" height="214" rx="18" fill="{card}"/>'
            '<rect x="142" y="54" width="104" height="10" rx="5" fill="{lineDk}"/>'
            '<rect x="254" y="50" width="30" height="18" rx="9" fill="{blueT}"/><rect x="262" y="56" width="14" height="6" rx="3" fill="{blue}"/>'
            + linhas +
            '<g class="p"><rect x="384" y="97" width="48" height="24" rx="12" fill="{blue}"/>'
            '<path d="M399 109h17M410 103.5l6 5.5-6 5.5" stroke="{white}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>'
            '</g>'
            '<g class="f2"><circle cx="520" cy="92" r="40" fill="{card}"/><circle cx="520" cy="92" r="31" fill="{blueT}"/>'
            '<circle cx="520" cy="92" r="31" stroke="{blue}" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 5" class="gira2" style="transform-origin:520px 92px"/>'
            '<path class="gira2" style="transform-origin:520px 92px" d="M520 92V74" stroke="{blueDk}" stroke-width="3.5" stroke-linecap="round"/>'
            '<path class="gira" style="transform-origin:520px 92px" d="M520 92h14" stroke="{blue}" stroke-width="3" stroke-linecap="round"/>'
            '<circle cx="520" cy="92" r="4" fill="{blueDk}"/></g>')


def agenda():
    grade = ''
    for k in range(5):
        y = 86 + k * 38
        grade += f'<rect x="132" y="{y-3}" width="18" height="6" rx="3" fill="{{line}}"/><rect x="160" y="{y}" width="212" height="1.5" fill="{{line2}}"/>'
    for k in range(4):
        x = 162 + k * 54
        grade += f'<rect x="{x+16}" y="68" width="18" height="6" rx="3" fill="{{line}}"/>'
    return (fundo() + brilho(84, 76, 10) + brilho(600, 220, 8, 'b b2') + brilho(404, 236, 6, 'b b3') +
            '<path class="tr" d="M270 152C330 152 348 118 404 118" stroke="{blue}" stroke-opacity=".55" stroke-width="2.5" stroke-linecap="round"/>'
            '<g class="f">'
            '<rect x="110" y="34" width="280" height="214" rx="18" fill="{card}"/>'
            '<rect x="132" y="48" width="96" height="10" rx="5" fill="{lineDk}"/>'
            '<circle cx="348" cy="53" r="9" fill="{line2}"/><circle cx="370" cy="53" r="9" fill="{line2}"/>'
            '<path d="M350 49.5l-3.5 3.5 3.5 3.5M368 49.5l3.5 3.5-3.5 3.5" stroke="{lineDk}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
            + grade +
            '<rect x="164" y="90" width="48" height="32" rx="8" fill="{greenT}"/><rect x="164" y="90" width="4" height="32" rx="2" fill="{green}"/><rect x="174" y="99" width="28" height="6" rx="3" fill="{green}" fill-opacity=".7"/>'
            '<rect x="272" y="166" width="48" height="32" rx="8" fill="{purpleT}"/><rect x="272" y="166" width="4" height="32" rx="2" fill="{purple}"/><rect x="282" y="175" width="28" height="6" rx="3" fill="{purple}" fill-opacity=".7"/>'
            '<rect x="326" y="94" width="48" height="50" rx="8" fill="{amberT}"/><rect x="326" y="94" width="4" height="50" rx="2" fill="{amber}"/><rect x="336" y="103" width="28" height="6" rx="3" fill="{amber}" fill-opacity=".7"/>'
            '<rect class="acende" x="214" y="124" width="56" height="62" rx="11" stroke="{blue}" stroke-width="2"/>'
            '<rect x="218" y="128" width="48" height="54" rx="8" fill="{blue}"/>'
            '<rect x="226" y="140" width="20" height="14" rx="4" fill="{white}"/><path d="M247 147l9-5.5v11z" fill="{white}"/>'
            '<rect x="226" y="162" width="32" height="6" rx="3" fill="{white}" fill-opacity=".75"/>'
            '</g>'
            '<g class="f2">'
            '<rect x="410" y="66" width="176" height="104" rx="20" fill="{card}"/>'
            '<circle cx="434" cy="90" r="12" fill="{green}"/><path d="M429 90.5l3.5 3.5 6.5-7" stroke="{white}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
            '<rect x="454" y="83" width="84" height="8" rx="4" fill="{lineDk}"/><rect x="454" y="97" width="58" height="7" rx="3.5" fill="{line}"/>'
            '<rect x="424" y="116" width="148" height="32" rx="10" fill="{blueT}"/>'
            '<rect x="434" y="125" width="16" height="12" rx="3" fill="{blue}"/><path d="M451 131l7-4.5v9z" fill="{blue}"/>'
            '<rect class="l" x="466" y="128" width="88" height="7" rx="3.5" fill="{blue}" fill-opacity=".7"/>'
            '<path d="M548 158l3 3 6-6.5M554 161l1 1 6-6.5" stroke="{blue}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
            '</g>')


def sala():
    return (fundo() + brilho(612, 236, 7) + brilho(54, 60, 8, 'b b2') +
            '<g class="f">'
            '<rect x="70" y="28" width="330" height="224" rx="20" fill="{video}"/>'
            '<path d="M160 252Q160 186 235 180Q310 186 310 252Z" fill="{blue}"/>'
            '<path d="M218 180h34l-17 22z" fill="{card}"/>'
            '<rect x="225" y="156" width="20" height="28" rx="8" fill="{skin}"/>'
            '<circle cx="235" cy="128" r="34" fill="{skin}"/>'
            '<path d="M201 126Q199 90 235 88Q272 90 269 126Q262 106 240 104Q214 104 201 126Z" fill="{hair}"/>'
            '<rect x="86" y="44" width="58" height="22" rx="8" fill="{card}"/>'
            '<circle class="pisca" cx="99" cy="55" r="4.5" fill="{red}"/><rect x="108" y="52" width="26" height="6" rx="3" fill="{lineDk}"/>'
            '<rect x="312" y="44" width="74" height="54" rx="12" fill="{self}"/>'
            '<circle cx="349" cy="66" r="10" fill="{skin}"/><path d="M331 98Q331 80 349 79Q367 80 367 98Z" fill="{blueDk}"/>'
            '<rect x="88" y="176" width="6" height="26" rx="3" class="onda" fill="{blue}"/>'
            '<rect x="98" y="176" width="6" height="26" rx="3" class="onda d1" fill="{blue}"/>'
            '<rect x="108" y="176" width="6" height="26" rx="3" class="onda d2" fill="{blue}"/>'
            '<rect x="118" y="176" width="6" height="26" rx="3" class="onda d3" fill="{blue}"/>'
            '<rect x="175" y="206" width="120" height="36" rx="18" fill="{card}"/>'
            '<circle cx="199" cy="224" r="12" fill="{line2}"/><rect x="195" y="216" width="8" height="12" rx="4" fill="{lineDk}"/>'
            '<circle cx="235" cy="224" r="12" fill="{line2}"/><rect x="227" y="219" width="12" height="10" rx="3" fill="{lineDk}"/><path d="M240 224l5-3v6z" fill="{lineDk}"/>'
            '<circle cx="271" cy="224" r="12" fill="{red}"/><rect x="263" y="222" width="16" height="5" rx="2.5" fill="{white}"/>'
            '</g>'
            '<g class="f2">'
            '<rect x="416" y="28" width="164" height="224" rx="20" fill="{card}"/>'
            '<rect x="432" y="46" width="52" height="10" rx="5" fill="{blue}"/><rect x="492" y="46" width="40" height="10" rx="5" fill="{line2}"/>'
            '<rect class="l" x="432" y="72" width="124" height="7" rx="3.5" fill="{line}"/>'
            '<rect class="l d1" x="432" y="86" width="100" height="7" rx="3.5" fill="{line}"/>'
            '<rect class="l d2" x="432" y="100" width="116" height="7" rx="3.5" fill="{line}"/>'
            '<rect x="432" y="120" width="132" height="60" rx="12" fill="{blueT}"/>'
            '<rect x="444" y="132" width="56" height="7" rx="3.5" fill="{blue}"/>'
            '<rect x="444" y="146" width="96" height="6" rx="3" fill="{blue}" fill-opacity=".4"/>'
            '<rect x="444" y="158" width="76" height="6" rx="3" fill="{blue}" fill-opacity=".4"/>'
            '<path class="assina" d="M438 206c8-14 14-14 14-4s4 10 10-2 10-12 12-2 6 8 12-2 8-8 10 0 6 4 14-4" stroke="{blueDk}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
            '<rect x="432" y="222" width="132" height="1.5" fill="{line2}"/>'
            '</g>')


def termo():
    return (fundo() + brilho(92, 210, 9) + brilho(566, 60, 9, 'b b2') + brilho(612, 196, 6, 'b b3') +
            '<g class="f2">'
            '<path d="M170 64l40 14v32c0 26-18 42-40 50-22-8-40-24-40-50V78z" fill="{card}"/>'
            '<path d="M170 80l26 9v21c0 17-11 28-26 33-15-5-26-16-26-33V89z" fill="{blueT}"/>'
            '<g class="p"><circle cx="170" cy="112" r="14" fill="{blue}"/><path d="M163.5 112.5l4.5 4.5 8.5-9" stroke="{white}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g>'
            '</g>'
            '<g class="f">'
            '<rect x="252" y="18" width="140" height="246" rx="28" fill="{ink}"/>'
            '<rect x="260" y="28" width="124" height="226" rx="21" fill="{card}"/>'
            '<rect x="304" y="34" width="36" height="6" rx="3" fill="{ink}"/>'
            '<rect x="274" y="56" width="76" height="10" rx="5" fill="{lineDk}"/>'
            '<rect class="l" x="274" y="78" width="96" height="6" rx="3" fill="{line}"/>'
            '<rect class="l d1" x="274" y="91" width="84" height="6" rx="3" fill="{line}"/>'
            '<rect class="l d2" x="274" y="104" width="92" height="6" rx="3" fill="{line}"/>'
            '<rect class="l d3" x="274" y="117" width="70" height="6" rx="3" fill="{line}"/>'
            '<rect class="l d4" x="274" y="130" width="88" height="6" rx="3" fill="{line}"/>'
            '<rect class="l d5" x="274" y="143" width="58" height="6" rx="3" fill="{line}"/>'
            '<rect x="274" y="166" width="22" height="22" rx="6" stroke="{lineDk}" stroke-width="1.5"/>'
            '<rect class="caixa" x="274" y="166" width="22" height="22" rx="6" fill="{blue}"/>'
            '<path class="marca" d="M279.5 177.5l4 4 7.5-8" stroke="{white}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
            '<rect x="304" y="173" width="62" height="8" rx="4" fill="{line}"/>'
            '<rect class="p" x="274" y="204" width="96" height="32" rx="16" fill="{blue}"/>'
            '<rect x="298" y="217" width="48" height="6" rx="3" fill="{white}" fill-opacity=".9"/>'
            '</g>'
            '<g class="f2">'
            '<rect x="420" y="146" width="140" height="68" rx="18" fill="{card}"/>'
            '<circle cx="446" cy="180" r="14" fill="{redT}"/><circle class="pisca" cx="446" cy="180" r="6" fill="{red}"/>'
            '<rect x="470" y="168" width="70" height="8" rx="4" fill="{lineDk}"/><rect x="470" y="184" width="48" height="7" rx="3.5" fill="{line}"/>'
            '</g>'
            '<g class="f"><circle cx="488" cy="90" r="28" fill="{greenT}"/>'
            '<rect x="477" y="88" width="22" height="17" rx="4" fill="{green}"/>'
            '<path d="M481 88v-5a7 7 0 0 1 14 0v5" stroke="{green}" stroke-width="3" stroke-linecap="round"/>'
            '<circle cx="488" cy="96" r="2.5" fill="{white}"/></g>')


CENAS = {'conexao-whatsapp': conexao, 'agente-sabe': agente, 'fila-atendimentos': fila,
         'agenda-teleconsulta': agenda, 'sala-telemedicina': sala, 'termo-consentimento': termo}

for nome, fn in CENAS.items():
    corpo = fn()
    for pal, pasta in ((CLARO, OUT), (ESCURO, OUT + '/escuro')):
        svg = ('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 640 280" fill="none" aria-hidden="true">'
               + CSS + corpo.format(**pal) + '</svg>\n')
        open(f'{pasta}/{nome}.svg', 'w').write(svg)
print('ok', list(CENAS))
