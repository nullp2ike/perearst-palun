import { d1 } from './content/d1';
import { d2 } from './content/d2';
import { d3 } from './content/d3';
import { d4 } from './content/d4';
import { d5 } from './content/d5';
import { endings } from './content/endings';
import { arcsEt } from '../../content/arcs/et';
import { et as hearingEt } from '../../content/hearing/et';
import { et as auditEt } from '../../content/audit/et';
import { ref } from './content/ref';
import { ui } from './ui';

/** Eesti keel — lähtekeel. Kõik võtmed peavad siin olemas olema. */
export const et = { ...ui, ...ref, ...endings, ...arcsEt, ...hearingEt, ...auditEt, ...d1, ...d2, ...d3, ...d4, ...d5 };
