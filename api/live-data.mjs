import { getLiveData } from '../lib/fbib.mjs';

export default async function handler(request, response) {
  try {
    const requested = Number(request.query?.groupId || 4200);
    const groupId = requested === 4340 ? 4340 : 4200;
    const data = await getLiveData(groupId);
    response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=300');
    response.status(200).json(data);
  } catch (error) {
    response.status(502).json({ error: 'No se pudieron actualizar los datos oficiales de FBIB', detail: error.message });
  }
}
