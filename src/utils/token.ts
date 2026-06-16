// src/utils/token.ts
export const isTokenExpired = (token: string): boolean => {
  try {
    // Découper le token en 3 parties (header.payload.signature)
    const payloadBase64 = token.split('.')[1];
    // Décoder la partie payload (Base64 -> chaîne JSON)
    const payloadJson = atob(payloadBase64);
    const payload = JSON.parse(payloadJson);
    // Vérifier si le timestamp d'expiration est dépassé (exp est en secondes)
    return payload.exp * 1000 < Date.now();
  } catch (error) {
    console.error('Erreur lors du décodage du token', error);
    return true; // En cas d'erreur, on considère le token comme expiré
  }
};