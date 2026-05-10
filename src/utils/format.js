export const formatPrice = (amount, currency = 'EUR') =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)

export const formatDimensions = ({ w, h }) => `${w} × ${h} cm`
