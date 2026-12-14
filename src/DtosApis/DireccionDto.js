/**
 * @typedef {Object} DireccionInput
 * @property {string} [comuna]
 * @property {string} [calle]
 * @property {string} [numero]
 * @property {boolean} [casa]
 * @property {string|null} [numeroDep]
 */

/**
 * Normaliza y congela el objeto de dirección.
 * @param {DireccionInput} [data={}]
 * @returns {Readonly<{
 *   comuna: string,
 *   calle: string,
 *   numero: string,
 *   casa: boolean,
 *   numeroDep: string|null
 * }>}
 */
export function crearDireccionDto(data = {}) {
    const casa = Boolean(data.casa);
    const rawDep = data.numeroDep ?? data.nunmeroDep ?? '';
    const numeroDep = casa ? null : String(rawDep).trim() || null;

return Object.freeze({
    comuna: String(data.comuna ?? '').trim(),
    calle: String(data.calle ?? '').trim(),
    numero: String(data.numero ?? '').trim(),
    casa,
    numeroDep,
});
}