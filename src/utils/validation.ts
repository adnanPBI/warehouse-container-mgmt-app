export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export const validateContainerNumber = (value: string): ValidationResult => {
  if (!value || value.trim() === '') {
    return { isValid: false, error: 'Container number is required' };
  }

  if (value.length < 3) {
    return { isValid: false, error: 'Container number must be at least 3 characters' };
  }

  if (value.length > 20) {
    return { isValid: false, error: 'Container number must not exceed 20 characters' };
  }

  // Basic format validation (alphanumeric and hyphens)
  const regex = /^[A-Z0-9-]+$/i;
  if (!regex.test(value)) {
    return { isValid: false, error: 'Container number can only contain letters, numbers, and hyphens' };
  }

  return { isValid: true };
};

export const validateDoorNumber = (value: string): ValidationResult => {
  if (!value || value.trim() === '') {
    return { isValid: false, error: 'Door number is required' };
  }

  if (value.length > 10) {
    return { isValid: false, error: 'Door number must not exceed 10 characters' };
  }

  return { isValid: true };
};

export const validatePieceCount = (pieceCount: any[]): ValidationResult => {
  if (!pieceCount || pieceCount.length === 0) {
    return { isValid: false, error: 'At least one piece count entry is required' };
  }

  for (const pc of pieceCount) {
    if (!pc.type || pc.type.trim() === '') {
      return { isValid: false, error: 'Package type is required for all entries' };
    }

    if (pc.quantity === undefined || pc.quantity === null) {
      return { isValid: false, error: 'Quantity is required for all entries' };
    }

    if (pc.quantity < 0) {
      return { isValid: false, error: 'Quantity cannot be negative' };
    }

    if (pc.quantity === 0) {
      return { isValid: false, error: 'Quantity must be greater than zero' };
    }

    if (pc.quantity > 10000) {
      return { isValid: false, error: 'Quantity seems unreasonably high. Please verify.' };
    }
  }

  return { isValid: true };
};

export const validateMaterials = (materials: any): ValidationResult => {
  if (!materials) {
    return { isValid: true }; // Materials are optional
  }

  const values = [materials.pallets, materials.shrinkWrap, materials.airBags, materials.dunnage];

  for (const value of values) {
    if (value < 0) {
      return { isValid: false, error: 'Material quantities cannot be negative' };
    }

    if (value > 10000) {
      return { isValid: false, error: 'Material quantity seems unreasonably high. Please verify.' };
    }
  }

  return { isValid: true };
};

export const validateDiscrepancies = (value: string): ValidationResult => {
  // Discrepancies are optional
  if (!value || value.trim() === '') {
    return { isValid: true };
  }

  if (value.length > 1000) {
    return { isValid: false, error: 'Discrepancies text must not exceed 1000 characters' };
  }

  return { isValid: true };
};

export const validateImages = (images: any[]): ValidationResult => {
  if (!images || images.length === 0) {
    return { isValid: false, error: 'At least one image is required' };
  }

  if (images.length > 50) {
    return { isValid: false, error: 'Maximum 50 images allowed' };
  }

  return { isValid: true };
};

export const validateEmail = (email: string): ValidationResult => {
  if (!email || email.trim() === '') {
    return { isValid: false, error: 'Email is required' };
  }

  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address' };
  }

  return { isValid: true };
};

export const validateContainerData = (data: any): ValidationResult => {
  // Validate container number
  const containerNumberResult = validateContainerNumber(data.containerNumber);
  if (!containerNumberResult.isValid) {
    return containerNumberResult;
  }

  // Validate transaction type
  if (!data.transactionType) {
    return { isValid: false, error: 'Transaction type is required' };
  }

  // Validate door number
  const doorNumberResult = validateDoorNumber(data.doorNumber);
  if (!doorNumberResult.isValid) {
    return doorNumberResult;
  }

  // Validate piece count
  const pieceCountResult = validatePieceCount(data.pieceCount);
  if (!pieceCountResult.isValid) {
    return pieceCountResult;
  }

  // Validate materials
  const materialsResult = validateMaterials(data.materialsSupplied);
  if (!materialsResult.isValid) {
    return materialsResult;
  }

  // Validate discrepancies
  const discrepanciesResult = validateDiscrepancies(data.discrepancies);
  if (!discrepanciesResult.isValid) {
    return discrepanciesResult;
  }

  return { isValid: true };
};
