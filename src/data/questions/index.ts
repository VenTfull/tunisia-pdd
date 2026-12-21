import { Question } from '../../types';
import { Q01_CIRCULATION_A } from './q01_circulation_a';
import { Q02_CIRCULATION_B } from './q02_circulation_b';
import { Q03_PRIORITY_A } from './q03_priority_a';
import { Q04_PRIORITY_B } from './q04_priority_b';
import { Q05_SIGNS_A } from './q05_signs_a';
import { Q06_SIGNS_B } from './q06_signs_b';
import { Q07_PENALTIES } from './q07_penalties';
import { Q08_OVERTAKING } from './q08_overtaking';
import { Q09_DRIVER_VEHICLE } from './q09_driver_vehicle';
import { Q10_PARKING } from './q10_parking';
import { Q11_FIRST_AID } from './q11_first_aid';
import { Q12_MAINT_HAZMAT } from './q12_maint_hazmat';

export const QUESTIONS: Question[] = [
  ...Q01_CIRCULATION_A,
  ...Q02_CIRCULATION_B,
  ...Q03_PRIORITY_A,
  ...Q04_PRIORITY_B,
  ...Q05_SIGNS_A,
  ...Q06_SIGNS_B,
  ...Q07_PENALTIES,
  ...Q08_OVERTAKING,
  ...Q09_DRIVER_VEHICLE,
  ...Q10_PARKING,
  ...Q11_FIRST_AID,
  ...Q12_MAINT_HAZMAT,
];
