from pathlib import Path
import yaml

source = next(Path('/home/user/Attachments').glob('pasted-1_*.txt'))
view = yaml.safe_load(source.read_text())
heading_names = ['Sala de TV', 'Suíte Casal', 'Hall', 'Cozinha', 'Banheiro Social']
rooms = {}
for section in view['sections']:
    for card in section['cards']:
        if card['type'] == 'heading':
            name = card['heading']
            rooms[name] = {'name': name, 'cards': []}
        else:
            rooms[name]['cards'].append(card)
assert list(rooms) == heading_names
weather = view.pop('header')['header']['card']
master = view.pop('footer')
view.update(title='Apartamento 401', max_columns=1, path='home', sections=[{'type': 'grid', 'cards': [
    {**weather, 'grid_options': {'columns': 12}},
    {**master, 'grid_options': {'columns': 12}},
    {'type': 'custom:home-glass-nav', 'rooms': list(rooms.values()), 'grid_options': {'columns': 12, 'rows': 'auto'}},
]}])
class Dumper(yaml.SafeDumper):
    def increase_indent(self, flow=False, indentless=False):
        return super().increase_indent(flow, False)
Dumper.add_representer(str, lambda d, s: d.represent_scalar('tag:yaml.org,2002:str', s, style='|' if '\n' in s else None))
result = yaml.dump({'views': [view]}, Dumper=Dumper, allow_unicode=True, sort_keys=False, width=120)
assert yaml.safe_load(result) == {'views': [view]}
Path('packages/web/public/ha-downloads/home-vidro.yaml').write_text('# Vista Apartamento 401. Em um dashboard existente, substitua só a vista anterior dentro de views.\n# Para manter o URL antigo, troque path: home pelo path da sua vista original.\n'+result)
