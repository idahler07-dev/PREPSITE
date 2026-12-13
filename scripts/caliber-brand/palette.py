# Caliber palette (locked Dec 12 2026): cyan from the glass tutor + one warm accent (coral, the i-dot).
def lum(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    c = [x/12.92 if x <= .03928 else ((x+.055)/1.055)**2.4 for x in c]; return .2126*c[0]+.7152*c[1]+.0722*c[2]
def contrast(a, b):
    x, y = sorted([lum(a), lum(b)]); return (y+.05)/(x+.05)
# name, hex, role
CORE = [
    ('Ink', '#0A2742', 'Text, and the eyes of Cal and the tutor'),
    ('Caliber cyan', '#0596BC', 'Brand colour: Cal, the app icon, the tutor glass, charts'),
    ('Coral', '#FF6A45', 'The one warm accent: the i-dot, upgrade and "you did it" moments'),
    ('Paper', '#FFFFFF', 'Page background'),
]
CYAN = [('50', '#EFFBFE'), ('100', '#D9F7FD'), ('300', '#86E1F3'), ('400', '#22B8DA'), ('500', '#0596BC'), ('600', '#047C9E'), ('700', '#036C8C'), ('900', '#0A2742')]
CORAL = [('100', '#FFECE6'), ('300', '#FFA58F'), ('500', '#FF6A45'), ('700', '#C43E1C')]
NEUTRAL = [('Paper', '#FFFFFF'), ('Mist', '#F4F8FA'), ('Line', '#DCE8EE'), ('Slate', '#4E6478'), ('Ink', '#0A2742')]
STATUS = [('Correct', '#16A36A', '#0E7A4F'), ('Wrong', '#E5484D', '#C8191F'), ('Flagged', '#F2A20C', '#946307')]
# Pairs we promise pass WCAG AA (4.5:1) for normal text
PAIRS = [('#FFFFFF', '#047C9E', 'White on cyan 600 (primary button)'), ('#036C8C', '#FFFFFF', 'Cyan 700 text on white (links)'),
         ('#0A2742', '#FF6A45', 'Ink on coral (accent button)'), ('#C43E1C', '#FFFFFF', 'Coral 700 text on white'),
         ('#0A2742', '#22B8DA', 'Ink on cyan 400 (big friendly button)'), ('#4E6478', '#F4F8FA', 'Slate on mist (secondary text)'),
         ('#0A2742', '#FFFFFF', 'Ink on paper (body)'), ('#0E7A4F', '#FFFFFF', 'Correct ink on white')]
DARK = dict(background='#071B2E', surface='#0C2740', foreground='#E8F4FA', muted='#9DB6C8', primary='#5FD3EE', on_primary='#071B2E', accent='#FF8466')
TOKENS_LIGHT = {
    'background': '#FFFFFF', 'surface': '#FFFFFF', 'surface-2': '#F4F8FA', 'foreground': '#0A2742', 'muted-foreground': '#4E6478',
    'border': '#DCE8EE', 'primary': '#047C9E', 'primary-hover': '#036C8C', 'primary-foreground': '#FFFFFF', 'primary-soft': '#D9F7FD',
    'brand': '#0596BC', 'brand-bright': '#22B8DA', 'accent': '#FF6A45', 'accent-foreground': '#0A2742', 'accent-soft': '#FFECE6', 'accent-ink': '#C43E1C',
    'correct': '#16A36A', 'correct-ink': '#0E7A4F', 'wrong': '#E5484D', 'wrong-ink': '#C8191F', 'flagged': '#F2A20C', 'flagged-ink': '#946307',
}
TOKENS_DARK = {
    'background': '#071B2E', 'surface': '#0C2740', 'surface-2': '#123252', 'foreground': '#E8F4FA', 'muted-foreground': '#9DB6C8',
    'border': '#1E4062', 'primary': '#5FD3EE', 'primary-hover': '#86E1F3', 'primary-foreground': '#071B2E', 'primary-soft': '#0E3A55',
    'brand': '#22B8DA', 'brand-bright': '#5FD3EE', 'accent': '#FF8466', 'accent-foreground': '#071B2E', 'accent-soft': '#3A1E17', 'accent-ink': '#FF8466',
    'correct': '#3DD69B', 'correct-ink': '#3DD69B', 'wrong': '#FF6B70', 'wrong-ink': '#FF6B70', 'flagged': '#FFC145', 'flagged-ink': '#FFC145',
}
if __name__ == '__main__':
    for a, b, n in PAIRS: print(f'{contrast(a,b):5.2f} {n}')
    for a, b in [('foreground','background'),('muted-foreground','background'),('muted-foreground','surface'),('primary-foreground','primary'),('accent-foreground','accent'),('accent-ink','surface')]:
        print('dark', a, b, round(contrast(TOKENS_DARK[a], TOKENS_DARK[b]),2))
