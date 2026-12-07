import csv, json, zipfile, re, os, hashlib, collections, pathlib, sys, xml.etree.ElementTree as ET
from shapely.geometry import Polygon
from shapely.strtree import STRtree
from shapely import union_all
root=pathlib.Path(sys.argv[1])
out=pathlib.Path(sys.argv[2])
out.mkdir(exist_ok=True)
def rows(name):
    p=root/name
    for enc in ('utf-8-sig','utf-16','cp1256'):
        try:
            with p.open(encoding=enc,newline='') as f: r=list(csv.DictReader(f))
            if r and 'TxtMemo' in r[0]: return r
        except (UnicodeError,UnicodeDecodeError): pass
    raise ValueError(name)
data=rows('Rewa_Parcels_Data.csv')
corners=rows('Rewa_Parcels_Corners.csv')
front=rows('Rewa_Frontage_length_Data.csv')
ns={'k':'http://www.opengis.net/kml/2.2'}
def rings(name):
    with zipfile.ZipFile(root/name) as z: doc=ET.fromstring(z.read('doc.kml'))
    result=[]
    for pm in doc.findall('.//k:Placemark',ns):
        polygons=pm.findall('.//k:Polygon',ns)
        if not polygons: continue
        assert len(polygons)==1
        co=polygons[0].find('k:outerBoundaryIs/k:LinearRing/k:coordinates',ns)
        ring=[tuple(map(float,s.split(',')[:2])) for s in co.text.split()]
        assert ring[0]==ring[-1]
        result.append((pm,ring))
    return result
kml=rings('Rewa_Parcels.kmz')
main=rings('main_KML.kmz')
assert len(data)==len(kml)==len(main)==682
def key(r): return (int(r['TxtMemo']),int(r['Block_No']),r['Area_Sqm'])
bykey=collections.defaultdict(list)
for r in front: bykey[key(r)].append(float(r['Frontage_Length']))
byfid=collections.defaultdict(list)
for r in corners: byfid[int(r['ORIG_FID'])].append(r)
assert len(bykey)==682 and len(byfid)==682
records=[]
for i,(r,(pm,ring)) in enumerate(zip(data,kml),1):
    desc=pm.find('k:description',ns).text
    for field in ('TxtMemo','Block_No','Street_Width','Area_Sqm','Land_Use'):
        m=re.search(r'<td>'+field+r'</td>\s*<td>(.*?)</td>',desc,re.S)
        assert m,(i,field)
        v=m.group(1).strip()
        assert (v==r[field] if field=='Land_Use' else abs(float(v)-float(r[field]))<1e-5),(i,field,v,r[field])
    p=Polygon(ring)
    assert p.is_valid and p.area>0
    assert all(key(c)==key(r) for c in byfid[i])
    cr=[(float(c['POINT_X']),float(c['POINT_Y'])) for c in byfid[i]]
    records.append(dict(fid=i,num=int(r['TxtMemo']),block=int(r['Block_No']),use=r['Land_Use'],width=float(r['Street_Width']),area=float(r['Area_Sqm']),perimeter=float(r['Perimeter_m']),front=bykey[key(r)],corners=cr,ring=ring,p=p))
# verify matching duplicate geometry export, independent of feature ordering.
from collections import Counter
main_shapes=[Polygon(r) for _,r in main]
main_tree=STRtree(main_shapes)
nearest=[int(main_tree.nearest(p['p'].centroid)) for p in records]
assert len(set(nearest))==682
max_delta=max(p['p'].hausdorff_distance(main_shapes[j]) for p,j in zip(records,nearest))
print('Duplicate KML max boundary separation (m):',max_delta)
assert max_delta<0.1
records.sort(key=lambda r:r['p'].centroid.x)
assert records[403]['p'].centroid.x<510410<records[404]['p'].centroid.x
groups={'riwa-1':records[404:],'riwa-2':records[:404]}
drawings={}; audit={}
src=['\u0645\u0644\u0641\u0627\u062a \u0627\u0644\u0623\u0648\u062a\u0648\u0643\u0627\u062f CSV/KML','CAD CSV/KML source']
res='\u0633\u0643\u0646\u064a'; mixed=res+' \u062a\u062c\u0627\u0631\u064a'
for name,rr in groups.items():
    rr.sort(key=lambda r:r['num'])
    expected=278 if name=='riwa-1' else 404
    assert [r['num'] for r in rr]==list(range(1,expected+1))
    assert set(r['use'] for r in rr)=={res,mixed}
    xmin=min(r['p'].bounds[0] for r in rr); ymin=min(r['p'].bounds[1] for r in rr)
    xmax=max(r['p'].bounds[2] for r in rr); ymax=max(r['p'].bounds[3] for r in rr)
    scale=1200/max(xmax-xmin,ymax-ymin)
    def xy(x,y):return [round((x-xmin)*scale+30,8),round((ymax-y)*scale+30,8)]
    view=[round((xmax-xmin)*scale+60,6),round((ymax-ymin)*scale+60,6)]
    regions=[];blocks=collections.defaultdict(list)
    for r in rr:
        n,b=r['num'],r['block']; blocks[b].append(r)
        label=['\u0642\u0637\u0639\u0629 '+str(n)+' - '+r['use'],('Commercial residential' if r['use']==mixed else 'Residential')+' plot '+str(n)]
        f=' / '.join(f'{x:.2f}' for x in r['front'])
        anchor=r['p'].representative_point()
        regions.append(dict(id=f'{name}-cad-{n}',kind='plot',number=str(n),blockNumber=str(b),vertices=[xy(*v) for v in r['ring']],anchor=xy(anchor.x,anchor.y),label=label,areaM2=r['area'],dimensions=[f'\u0639\u0631\u0636 \u0627\u0644\u0634\u0627\u0631\u0639: {r["width"]:g} \u0645\u061b \u0623\u0637\u0648\u0627\u0644 \u0627\u0644\u0648\u0627\u062c\u0647\u0627\u062a: {f} \u0645',f'Street width: {r["width"]:g} m; frontage lengths: {f} m'],description=[f'\u0628\u0644\u0648\u0643 {b}\u061b {r["use"]}\u061b \u0627\u0644\u0645\u062d\u064a\u0637 {r["perimeter"]:.2f} \u0645',f'Block {b}; {"Residential/commercial" if r["use"]==mixed else "Residential"}; perimeter {r["perimeter"]:.2f} m'],source=src))
    # block markers only, no invented block polygons
    for b,items in sorted(blocks.items()):
        point=union_all([x['p'] for x in items]).representative_point()
        regions.append(dict(id=f'{name}-cad-block-{b}',kind='block',number=str(b),blockNumber=str(b),anchor=xy(point.x,point.y),label=[f'\u0628\u0644\u0648\u0643 {b}',f'Block {b}'],areaM2=sum(x['area'] for x in items),description=[f'{len(items)} \u0642\u0637\u0639\u0629\u061b \u0645\u062c\u0645\u0648\u0639 \u0645\u0633\u0627\u062d\u0627\u062a \u0627\u0644\u0642\u0637\u0639 \u0641\u0642\u0637',f'{len(items)} plots; sum of parcel areas only, not gross block area']))
    shapes=[r['p'] for r in rr]; tree=STRtree(shapes); overlaps=[]
    for i,shape in enumerate(shapes):
        for j in tree.query(shape):
            if j<=i:continue
            area=shape.intersection(shapes[j]).area
            if area>1e-8:overlaps.append([rr[i]['num'],rr[j]['num'],area])
    overlaps.sort(key=lambda x:-x[2])
    notice=['\u062d\u062f\u0648\u062f \u0627\u0644\u0642\u0637\u0639 \u0645\u0646 \u0645\u0644\u0641\u0627\u062a \u0627\u0644\u0623\u0648\u062a\u0648\u0643\u0627\u062f\u061b \u0646\u0638\u0627\u0645 \u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a \u063a\u064a\u0631 \u0645\u0624\u0643\u062f\u060c \u0631\u0633\u0645 \u0645\u062d\u0644\u064a \u062f\u0648\u0646 \u062a\u062b\u0628\u064a\u062a \u062c\u063a\u0631\u0627\u0641\u064a. \u0641\u0635\u0644 \u0627\u0644\u0645\u0634\u0631\u0648\u0639\u064a\u0646 \u0645\u0633\u062a\u0646\u062a\u062c \u0645\u0646 \u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a \u0648\u0627\u0644\u062a\u0631\u0642\u064a\u0645. \u062a\u0633\u062c\u064a\u0644 \u0631\u063a\u0628\u0629 \u0634\u0631\u0627\u0621 \u0641\u0642\u0637.','CAD parcel boundaries; CRS unconfirmed, local drawing only. Project assignment inferred from coordinates and numbering. Purchase-interest registration only.']
    drawings[name]=dict(view=view,source=src,notice=notice,regions=regions)
    audit[name]=dict(count=expected,blocks=len(blocks),area_m2=sum(r['area'] for r in rr),land_use=dict(collections.Counter(r['use'] for r in rr)),street_width_m=dict(collections.Counter(str(r['width']) for r in rr)),frontage_measurements=sum(len(r['front']) for r in rr),corner_rows=sum(len(r['corners']) for r in rr),max_csv_vs_polygon_area_difference_m2=max(abs(r['area']-r['p'].area) for r in rr),overlaps=overlaps,coordinate_system='Unknown projected XY; no geographic placement',transform=dict(min_x=xmin,max_y=ymax,scale=scale,pad=30))
    print(name,{k:v for k,v in audit[name].items() if k not in ('overlaps','land_use')},'largest_overlap',overlaps[:1])
assert audit['riwa-1']['blocks']==29 and audit['riwa-2']['blocks']==37
assert abs(audit['riwa-1']['area_m2']-260052.5728462374)<1e-6
assert abs(audit['riwa-2']['area_m2']-353666.8799990841)<1e-6
assert sum(v['frontage_measurements'] for v in audit.values())==837
assert sum(v['corner_rows'] for v in audit.values())==3574
assert any(a==339 and b==340 and .87<c<.88 for a,b,c in audit['riwa-2']['overlaps'])
for filename,value in [('riwa-cad-drawings.json',drawings),('riwa-cad-validation.json',audit)]:
    (out/filename).write_text(json.dumps(value,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print('Validated source exports; prepared',out)
