/**
 * Compatibilidad: la implementación canónica vive en `@/lib/utils/mediaUrl`.
 * Se mantiene este módulo como re-export para no duplicar la lógica de resolución
 * y seguridad de URLs de evidencia (BUG-INT-35 / BUG-H43-WEB-02).
 */
export { resolverUrlEvidencia } from '@/lib/utils/mediaUrl';
