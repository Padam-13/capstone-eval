export const curatedModels=Object.freeze({
  "realisticHouse": {
    "workspace": "architecture",
    "name": "Realistic House with Interior",
    "author": "Blender Studio™ (@Blend_GUY)",
    "url": "https://sketchfab.com/3d-models/realistic-house-with-interior-c57c2019e5c84e1a8cd0c37c5b87b7ec",
    "id": "20000000-0000-4000-8000-000000000001.glb",
    "triangles": 77500,
    "description": "Textured building with interior layout. Floor grouping depends on the actual mesh names."
  },
  "fourCylinder": {
    "workspace": "engineering",
    "name": "Four-cylinder Engine",
    "author": "devkrsm",
    "url": "https://sketchfab.com/3d-models/4-cylinder-engine-448e9e6fdd0c469ba14573f1a35c2ee0",
    "id": "20000000-0000-4000-8000-000000000002.glb",
    "triangles": 57100,
    "description": "CAD engine assembly. Explode and isolate work on separate meshes; mechanism motion is not verified."
  },
  "realisticHeart": {
    "workspace": "biology",
    "name": "Realistic Human Heart",
    "author": "neshallads",
    "url": "https://sketchfab.com/3d-models/realistic-human-heart-3f8072336ce94d18b3d0d055a1ece089",
    "id": "20000000-0000-4000-8000-000000000003.glb",
    "triangles": 22600,
    "description": "Textured educational heart. Internal anatomy and separate structures are not verified."
  }
});
export const curatedLimit=48*1024*1024;
export const getCurated=key=>Object.hasOwn(curatedModels,key)?curatedModels[key]:null;
export const modelsFor=workspace=>Object.entries(curatedModels).filter(([,m])=>m.workspace===workspace);
export const credit=m=>({name:m.name,author:m.author,url:m.url,license:'CC Attribution (CC BY)',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',source:'Sketchfab'});
export const curatedAsset=m=>({id:m.id,...credit(m)});
