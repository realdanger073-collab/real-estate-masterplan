import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import clipping from "polygon-clipping";

const read = async name => JSON.parse(await readFile(new URL("../../data/"+name,import.meta.url),"utf8"));
const { features } = await read("doha-gis-722.json");
const reference = await read("doha-residential-plan.json");
const { plan } = await read("doha-map-imagery.json");

function inside([x,y],ring) {
  let result=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [[ax,ay],[bx,by]]=[ring[i],ring[j]];
    if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)result=!result;
  }
  return result;
}

test("GIS plan 722 retains all 71 plot numbers and recorded areas, plus four separately identified facilities",()=>{
  assert.equal(features.length,75);
  const plots=features.filter(f=>f.properties.land_use==="residential");
  assert.deepEqual(plots.map(f=>f.properties.plot_number),reference.map(p=>p.number));
  assert.deepEqual(plots.map(f=>Math.round(f.properties.source_area_m2*100)),reference.map(p=>Math.round(p.area*100)));
  assert.deepEqual(features.slice(71).map(f=>f.properties.land_use).sort(),["commercial","garden","kindergarten","mosque"]);
  assert.equal(new Set(features.map(f=>f.id)).size,75);
});

test("GIS polygons are closed, in the existing map frame, with interior labels and no positive-area overlaps",()=>{
  const [a,b,,d]=plan.coordinates;
  const ux=b[0]-a[0],uy=b[1]-a[1],vx=d[0]-a[0],vy=d[1]-a[1],det=ux*vy-uy*vx;
  for(const f of features){
    assert.equal(f.geometry.type,"Polygon");
    assert.equal(f.properties.approval_status,"pending_review");
    assert.equal(f.properties.source_crs,"EPSG:32637");
    const ring=f.geometry.coordinates[0];
    assert(ring.length>=4);
    assert.deepEqual(ring[0],ring.at(-1));
    assert(inside(f.properties.label,ring),f.id);
    for(const [lon,lat] of ring){
      const x=lon-a[0],y=lat-a[1],u=(x*vy-y*vx)/det,v=(ux*y-uy*x)/det;
      assert(u>=0&&u<=1&&v>=0&&v<=1,f.id);
    }
  }
  for(let i=0;i<features.length;i++)for(let j=i+1;j<features.length;j++){
    const overlap=clipping.intersection(features[i].geometry.coordinates,features[j].geometry.coordinates);
    assert.equal(overlap.length,0,features[i].id+" vs "+features[j].id);
  }
});
