import { d1 } from './content/d1';
import { d2 } from './content/d2';
import { d3 } from './content/d3';
import { d4 } from './content/d4';
import { d5 } from './content/d5';
import { d6 } from './content/d6';
import { d7 } from './content/d7';
import { d8 } from './content/d8';
import { d9 } from './content/d9';
import { d10 } from './content/d10';
import { d11 } from './content/d11';
import { d12 } from './content/d12';
import { d13 } from './content/d13';
import { d14 } from './content/d14';
import { d15 } from './content/d15';
import { d16 } from './content/d16';
import { d17 } from './content/d17';
import { d18 } from './content/d18';
import { d19 } from './content/d19';
import { d20 } from './content/d20';
import { endings } from './content/endings';
import { arcsEt } from '../../content/arcs/et';
import { et as hearingEt } from '../../content/hearing/et';
import { et as auditEt } from '../../content/audit/et';
import { ref } from './content/ref';
import { ui } from './ui';

/** Eesti keel — lähtekeel. Kõik võtmed peavad siin olemas olema. */
export const et = { ...ui, ...ref, ...endings, ...arcsEt, ...hearingEt, ...auditEt, ...d1, ...d2, ...d3, ...d4, ...d5, ...d6, ...d7, ...d8, ...d9, ...d10, ...d11, ...d12, ...d13, ...d14, ...d15, ...d16, ...d17, ...d18, ...d19, ...d20 };
