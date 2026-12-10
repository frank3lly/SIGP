/**
 * SGIP - Mapeo de Identificadores entre Servidor (Cámaras) y Plano Vectorial SVG
 */

// cam_02 (33 plazas): L4-B02..B09, L4-A02..A09, L4-A01, L4-B01, L3-B01..B09 y L3-A01..A06
const cam02Spots = [];
for (let i = 2; i <= 9; i++) cam02Spots.push('L4-B' + String(i).padStart(2, '0'));
for (let i = 2; i <= 9; i++) cam02Spots.push('L4-A' + String(i).padStart(2, '0'));
cam02Spots.push('L4-A01');
cam02Spots.push('L4-B01');
for (let i = 1; i <= 9; i++) cam02Spots.push('L3-B' + String(i).padStart(2, '0'));
for (let i = 1; i <= 6; i++) cam02Spots.push('L3-A' + String(i).padStart(2, '0'));

// cam_uce_01 (54 plazas): L4-B01..B09, L4-A01..A09 (A08/A09 invertidos), L3-B01..B09,
// L3-A01..A09, L2-B09..B01 y L2-A09..A01 (las filas L2 se numeran al revés en la cámara)
const camUce01Spots = [];
for (let i = 1; i <= 9; i++) camUce01Spots.push('L4-B' + String(i).padStart(2, '0'));
for (let i = 1; i <= 7; i++) camUce01Spots.push('L4-A' + String(i).padStart(2, '0'));
camUce01Spots.push('L4-A09');
camUce01Spots.push('L4-A08');
for (let i = 1; i <= 9; i++) camUce01Spots.push('L3-B' + String(i).padStart(2, '0'));
for (let i = 1; i <= 9; i++) camUce01Spots.push('L3-A' + String(i).padStart(2, '0'));
for (let i = 9; i >= 1; i--) camUce01Spots.push('L2-B' + String(i).padStart(2, '0'));
for (let i = 9; i >= 1; i--) camUce01Spots.push('L2-A' + String(i).padStart(2, '0'));

// cam_uce_02 (36 plazas): L1 y L2 (4 filas de 9, numeración de derecha a izquierda)
const camUce02Spots = [];
for (let i = 9; i >= 2; i--) camUce02Spots.push('L1-B' + String(i).padStart(2, '0'));
for (let i = 9; i >= 3; i--) camUce02Spots.push('L1-A' + String(i).padStart(2, '0'));
camUce02Spots.push('L1-B01');
camUce02Spots.push('L1-A02');
camUce02Spots.push('L1-A01');
for (let i = 9; i >= 1; i--) camUce02Spots.push('L2-B' + String(i).padStart(2, '0'));
for (let i = 9; i >= 1; i--) camUce02Spots.push('L2-A' + String(i).padStart(2, '0'));

export const CAMERA_SPOTS_MAP = {
  cam_02: cam02Spots,
  cam_uce_01: camUce01Spots,
  cam_uce_02: camUce02Spots,
};

export const CAMERA_METADATA = {
  cam_02: { name: 'Cámara 02 - Hileras L4/L3', resolution: '1280x1024', sector: 'Sector L4/L3' },
  cam_uce_01: { name: 'Cámara UCE 01 - Hileras L4/L3/L2', resolution: '1280x1024', sector: 'Sector L2-L4' },
  cam_uce_02: { name: 'Cámara UCE 02 - Hileras L1/L2', resolution: '1280x1024', sector: 'Sector L1-L2' },
};

// Índice inverso para búsqueda O(1)
export const SPOT_TO_CAMERA_MAP = {};
for (const [camId, spotList] of Object.entries(CAMERA_SPOTS_MAP)) {
  spotList.forEach((slotId, index) => {
    const internalId = 'spot_' + String(index + 1).padStart(2, '0');
    SPOT_TO_CAMERA_MAP[slotId] = {
      cameraId: camId,
      internalId: internalId,
      cameraName: CAMERA_METADATA[camId].name,
      sector: CAMERA_METADATA[camId].sector,
    };
  });
}

export function getSpotCameraInfo(slotId) {
  return SPOT_TO_CAMERA_MAP[slotId] || null;
}

export function mapCameraSpotToSlotId(cameraId, internalSpotId) {
  const list = CAMERA_SPOTS_MAP[cameraId];
  if (!list) return null;
  const match = internalSpotId.match(/spot_(\d+)/);
  if (!match) return null;
  const index = parseInt(match[1], 10) - 1;
  if (index >= 0 && index < list.length) {
    return list[index];
  }
  return null;
}

export function getMappingEntries(filterCameraId = 'all') {
  const entries = [];
  for (const [camId, spotList] of Object.entries(CAMERA_SPOTS_MAP)) {
    if (filterCameraId !== 'all' && filterCameraId !== camId) continue;
    spotList.forEach((slotId, index) => {
      const match = slotId.match(/(\d+)$/);
      const uiNum = match ? match[1] : String(index + 1).padStart(2, '0');
      entries.push({
        internalId: 'spot_' + String(index + 1).padStart(2, '0'),
        slotId: slotId,
        uiNum: uiNum,
        cameraId: camId,
        cameraName: CAMERA_METADATA[camId]?.name || camId,
        sector: CAMERA_METADATA[camId]?.sector || '',
        index: index + 1,
      });
    });
  }
  return entries;
}

if (typeof window !== 'undefined') {
  window.SGIPMapping = {
    CAMERA_SPOTS_MAP,
    CAMERA_METADATA,
    SPOT_TO_CAMERA_MAP,
    getSpotCameraInfo,
    mapCameraSpotToSlotId,
    getMappingEntries,
  };
}
