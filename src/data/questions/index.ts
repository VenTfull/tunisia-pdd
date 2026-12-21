import { Question } from '../../types';
import { SIGNS_AND_PRIORITY_QUESTIONS } from './signsAndPriority';
import { SPEED_AND_MANEUVERS_QUESTIONS } from './speedAndManeuvers';
import { PENALTIES_LIGHTS_AID_QUESTIONS } from './penaltiesLightsAid';

export const QUESTIONS: Question[] = [
  ...SIGNS_AND_PRIORITY_QUESTIONS,
  ...SPEED_AND_MANEUVERS_QUESTIONS,
  ...PENALTIES_LIGHTS_AID_QUESTIONS,
];
