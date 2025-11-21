import models from '../repositories/models.repository';

let currentIndex = 0;

export const getCurrentModel = () => models[currentIndex];

export const rotateModel = () => {
  currentIndex = (currentIndex + 1) % models.length;
  console.log(`🔄 Switched to model: ${models[currentIndex]}`);
};

export default { getCurrentModel, rotateModel };
