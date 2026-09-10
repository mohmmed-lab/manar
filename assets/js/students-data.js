/* ============================================================
   بيانات الطلاب — منصة حلقات المنار (تجريبي + Supabase)
   ============================================================ */
(function () {
  "use strict";
  var SB = window.KHLEL_SB || null;
  var LS_KEY = "manar.demo.students";

  // g = هدف: [القيمة, تحقّق؟]
  var SEED = [];

  function loadDemo(){ try{var r=localStorage.getItem(LS_KEY);if(r)return JSON.parse(r);}catch(e){}
    localStorage.setItem(LS_KEY,JSON.stringify(SEED)); return SEED.slice(); }
  function saveDemo(l){ localStorage.setItem(LS_KEY,JSON.stringify(l)); }

  async function list(){
    if(SB){ try{ const {data}=await SB.from("students")
        .select("id,full_name,stage,circles:circle_id(name)").order("created_at");
      return (data||[]).map(function(r){return {id:r.id,name:r.full_name,circle:r.circles?r.circles.name:"-",
        stage:r.stage||"-",memo:"-",juz:"-",level:"-",gHefz:["-",false],gTasbeet:["-",false],gReview:["-",false]};});
    }catch(e){return [];} }
    return loadDemo();
  }
  async function remove(id){
    if(SB){ try{ await SB.from("students").delete().eq("id",id); return true;}catch(e){return false;} }
    saveDemo(loadDemo().filter(function(s){return String(s.id)!==String(id);})); return true;
  }

  async function add(rec) {
    if (SB) { try { const { data } = await SB.from("students").insert(rec).select().single(); return data; } catch (e) { return null; } }
    var l = loadDemo(); rec.id = Date.now(); l.push(rec); saveDemo(l); return rec;
  }
  async function update(id, patch) {
    if (SB) { try { await SB.from("students").update(patch).eq("id", id); return true; } catch (e) { return false; } }
    saveDemo(loadDemo().map(function (x) { return String(x.id) === String(id) ? Object.assign(x, patch) : x; })); return true;
  }
  window.KHLEL_STUDENTS={ list:list, add:add, update:update, remove:remove };
})();
