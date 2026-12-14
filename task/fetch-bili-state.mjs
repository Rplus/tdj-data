import fs from 'fs';
import {
	outputJSON,
	compress_objects,
	remove_html_tag,
} from './u.mjs';

import {
	fetch_with_cached,
} from './u-fetch-bili.mjs';
// import { parse } from 'node-html-parser';


// const FORCE_FETCH = true;
const FORCE_FETCH = process.argv.includes('--force-fetch');

/*
// HTML
const res = await fetch_with_cached({
	url: 'https://wiki.biligame.com/tdj/api.php?action=parse&pageid=4467&prop=text&format=json',
	cached_path: `bili/state.res.json`,
	is_json: true,
	ignore_cached: FORCE_FETCH,
});

const doc = parse(res?.parse?.text?.['*'] ?? '');
const tbody = doc.querySelector('table.datatable tbody');
const rows = tbody.querySelectorAll('tr');

const status = rows.map((row, row_index) => {
	return row_index && row.querySelectorAll('td')
		.map((td, td_index) => td_index && td.textContent)
		.filter(Boolean);
})
.filter(Boolean)
.map(item => {
	return {
		name: item[0].replace('状态/', ''),
		cate: item[1],
		desc: item[5],
		dispellable: !item[2].includes('不可'),
		extendable: !item[3].includes('不可'),
		stealable: !item[4].includes('不可'),
	};
})
 */

const res = await fetch_with_cached({
	url: 'https://wiki.biligame.com/tdj/api.php?action=ask&query=[[分类:状态]]|limit=9999|?类别=cate|?驱散=dispellable|?扩散=extendable|?偷取=stealable|?描述=desc&format=json',
	cached_path: `bili-state.askquery.res.json`,
	is_json: true,
	ignore_cached: FORCE_FETCH,
});

const rawdata = res?.query?.results || {};
let status = Object.values(rawdata).map(({fulltext, printouts}) => {
	return {
		name: fulltext.replace('状态/', ''),
		cate: printouts.cate[0],
		desc: remove_html_tag(printouts.desc[0]),
		// dispellable: !printouts.dispellable[0].includes('不可'),
		// extendable: !printouts.extendable[0].includes('不可'),
		// stealable: !printouts.stealable[0].includes('不可'),
		'驅': !printouts.dispellable[0].includes('不可'),
		'擴': !printouts.extendable[0].includes('不可'),
		'偷': !printouts.stealable[0].includes('不可'),
	};
})



outputJSON({
	json: status,
	fn: './_mid/_state.raw.json',
	space: 2,
	// cn2tw: true,
});

{ // hotfix
	status.push({
		name: '䔄毒',
		desc: '攻擊前每移動1格，暴擊率降低15%（最多降低30%），行動結束時，損失10%最大氣血，若攻擊前每多移動1格，則額外損失10%最大氣血（最多額外20%）',
		'驅': true,
		'擴': false,
		'偷': false,
	});
	status.push({
		name: '濟世',
		cate: '其它',
		desc: '受到來自敵方的主動攻擊傷害後消失，移除1個「減益狀態」並恢復氣血（恢復量為施術者法攻的0.5倍）',
		'驅': false,
		'擴': false,
		'偷': false,
	});
	status.push({
		name: '濟世·煥',
		cate: '其它',
		desc: '受到來自敵方的主動攻擊傷害後消失，移除1個「減益狀態」，獲得1層「神佑狀態」並恢復氣血（恢復量為施術者法攻的0.5倍）',
		'驅': false,
		'擴': false,
		'偷': false,
	});
	status.push({
		name: '赤明野',
		cate: '其它',
		desc: '領域內友方主動攻擊攜帶「燃燒」的目標時，「對戰中」傷害和暴擊率提高 4/6/8/10%。領域內友方法術免傷、暴擊抗性提高 10/13/16/20%，遭受法術攻擊後，驅散自身領域內友方 2 個「有害狀態」。（領域內友方遭受法術攻擊後移除，自身所有絕學冷卻時間-1，並對攻擊者施加「疲弱I」狀態，持續 2 回合）',
		'驅': true,
		'擴': false,
		'偷': false,
	});
	status.push({
		name: '神佑狀態',
		cate: '其它',
		desc: '根據自身屬相或魂鏈進攻屬相施加「霜護」/「火蘊」/「雷動」狀態\n「霜護」：受治療效果提高10%，獲得時立刻驅散1個「減益狀態」，達到3層時立刻回復最大氣血的30%，並獲得「冰清」狀態，持續2回合（達到3層觸發後移除）。\n「火蘊」：遭受「固定傷害」降低10%，獲得時立刻驅散1個「減益狀態」，達到3層時立刻回復最大氣血的30%，並獲得「辟護」狀態，持續2回合（達到3層觸發後移除）。\n「雷動」：暴擊抗性提高10%，獲得時立刻驅散1個「減益狀態」，達到3層時立刻回復最大氣血的30%，並獲得「辟亂」狀態，持續2回合（達到3層觸發後移除）。',
		'驅': false,
		'擴': false,
		'偷': false,
	});
	status.push({
		name: '寒氣',
		cate: '其它',
		desc: '暴擊率-5%。行動結束時，若本次行動移動距離小於等於1格，獲得1層「寒氣」狀態，否則移除1層「寒氣」狀態。達到5層時，立刻轉化為「凍結」狀態，持續1回合（上限5層，其他，不可驅散）。',
		'驅': false,
		'擴': false,
		'偷': false,
	});
	status.push({
		name: '凍結',
		cate: '有害',
		desc: '獲得時清除自身護盾。暴擊率-25%，無法移動。（有害狀態，可驅散）。',
		'驅': true,
		'擴': false,
		'偷': true,
	});
	status.push({
		name: '冰稜',
		cate: '其它',
		desc: '傷害、免傷提高20%。行動結束時，若處於危險範圍外，獲得「遁形」狀態，持續1回合。',
		'驅': false,
		'擴': false,
		'偷': false,
	});
	status.push({
		name: '遁形',
		cate: '其它',
		desc: '無法被選中為目標，承受1次範圍傷害後移除本狀態。',
		'驅': false,
		'擴': false,
		'偷': false,
	});
	status.push({
		name: '敗露',
		cate: '其它',
		desc: '除氣血外全屬性降低15%，「抵擋致命傷害」效果失效。（下回合開始時移除）',
		'驅': false,
		'擴': false,
		'偷': false,
	});
	status.push({
		name: '暗狩',
		// cate: '其它',
		desc: '遭受「暗」屬相敵方攻擊時，每層使遭受剋制攻擊加成額外提升3% （上限5層，「暗影圍陣」消失時移除）',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});
	status.push({
		name: '積勢',
		// cate: '其它',
		desc: '射程+1，物理穿透+7%（達到3層時，攻擊「圍獵目標」無視護衛，主動攻擊後移除）',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});
	status.push({
		name: '虎符',
		cate: '其它',
		desc: '可選中「曹操」護衛範圍內的敵方目標，攻擊目標不包含「曹操」或其離場時移除。',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});
	status.push({
		name: '謀逆',
		cate: '其它',
		desc: '氣血外全屬性-10%。獲得「有害狀態」時將使其等級+1；獲得本狀態時，立即獲得1個隨機「防禦類有害狀態」。',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});
	status.push({
		name: '霸業',
		cate: '其它',
		desc: '暴擊抗性、免傷提高6%。3層時，若自身3格範圍內友方數量不少於敵方，則護衛範圍內的友方免疫敵方造成的「位移」和「傳送」效果（上限3層）。',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});
	status.push({
		name: '搦戰',
		// cate: '其它',
		desc: '若主動攻擊的目標中不包含施加者，傷害、暴擊率降低20%。行動結束時，若場上存在敵方「鬼神殺境」且自身不在該領域內，則移除「搦戰」狀態，反轉自身2個「有益狀態」為隨機「有害狀態」，並使「呂布」恢復其最大氣血的20%。',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});
	status.push({
		name: '戰意',
		// cate: '其它',
		desc: '傷害提高5%；閃避1次物理攻擊，閃避後對攻擊者造成1次「固定傷害」（自身物攻的50%），並移除1層。（上限2層）',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});
	status.push({
		name: '破器',
		// cate: '其它',
		desc: '神兵技能效果失效。若自身沒有神兵技能，則取代為與「呂布」作戰時，受到傷害提高20%。被施加時，在自身2格範圍內的隨機格生成專屬「遺落兵刃」機關，持續2回合（已攜帶時無法再次施加）。',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});
	status.push({
		name: '遺落兵刃',
		// cate: '其它',
		desc: '僅可拾取自身專屬兵刃，拾取後移除自身「破器」狀態（不可被清除）。',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});
	status.push({
		name: '奪勢',
		// cate: '其它',
		desc: '獲得目標除氣血外的基礎屬性的10%（可疊加，累積屬性不超過自身基礎屬性的50%）。主動攻擊擊殺目標後，本狀態持續時間+1回合。',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});
	status.push({
		name: '奪勢·煞',
		// cate: '其它',
		desc: '獲得目標除氣血外的基礎屬性的20%（可疊加，累積屬性不超過自身基礎屬性的60%）。主動攻擊擊殺目標後，本狀態持續時間+1回合。',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});
	status.push({
		name: '鬼神殺境',
		// cate: '其它',
		desc: '位於友方「鬼神殺境」內時，攜帶的所有可驅散「有害狀態」無效，使用傷害絕學後若造成擊殺，則重設該絕學冷卻時間。「呂布」離開該區域時移除，場上最多同時存在1個我方「鬼神殺境」。（下回合開始時移除）',
		// '驅': false,
		// '擴': false,
		// '偷': false,
	});

	status.forEach(i => {
		switch (i.name) {
			case '断寸I':
				i['驅'] = false;
				i['偷'] = false;
				break;
			case '压制':
				i['驅'] = false;
				break;
			case '蛇毒':
				i.cate = '有害';
				break;

			case '血咒':
				i.desc = '受治疗效果降低30%，触发「抵挡致命伤害」的效果后，自身随机1个主动绝学冷却时间+1，并获得「命蚀」状态，持续2回合。（有害状态，不可驱散）\n「命蚀」：伤害、免伤降低15%，（遭受攻击后移除）';
				break;
			default:
				break;
		}
	})
}

status.sort((a, b) => {
	return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
});

// status = compress_objects(status, [
// 	'dispellable',
// 	'extendable',
// 	'stealable'
// ]);

outputJSON({
	json: status,
	fn: './_pre/state.src.json',
	space: 2,
	cn2tw: true,
});

outputJSON({
	json: status,
	fn: '../src/lib/data/state.min.json',
	space: 0,
	cn2tw: true,
});
