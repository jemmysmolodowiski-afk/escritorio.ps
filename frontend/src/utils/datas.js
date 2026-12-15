// Data de hoje no fuso local (toISOString usaria UTC e viraria o dia após 21h no Brasil)
export function hojeLocal() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

export function formatarDataBr(iso) {
  return iso.split("-").reverse().join("/");
}
