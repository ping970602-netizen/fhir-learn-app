const FHIR_BASE_URL = 'https://hapi.fhir.org/baseR4';

async function fhirGet(query) {
  const res = await fetch(`${FHIR_BASE_URL}/${query}`, {
    headers: { Accept: 'application/fhir+json' }
  });
  if (!res.ok) throw new Error(`FHIR GET 失敗（${res.status}）：${query}`);
  return res.json();
}

async function fhirPost(resourceType, body) {
  const res = await fetch(`${FHIR_BASE_URL}/${resourceType}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/fhir+json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`FHIR POST 失敗（${res.status}）：${resourceType}`);
  return res.json();
}

async function fhirPut(resourceType, id, body) {
  const res = await fetch(`${FHIR_BASE_URL}/${resourceType}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/fhir+json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`FHIR PUT 失敗（${res.status}）：${resourceType}/${id}`);
  return res.json();
}
