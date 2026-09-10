/* إدارة النقل */
(function(){
  var list=document.getElementById("drv-list"), form=document.getElementById("drv-form");
  if(!list||!form) return;
  var K="manar.demo.drivers", tbody=document.querySelector("#view-transport tbody");
  function load(){try{var r=localStorage.getItem(K);if(r)return JSON.parse(r);}catch(e){}return [];}
  function save(l){localStorage.setItem(K,JSON.stringify(l));}
  function render(){var l=load();
    if(!l.length){tbody.innerHTML='<tr><td colspan="6" class="tbl-empty">لا توجد بيانات مسجلة</td></tr>';return;}
    tbody.innerHTML=l.map(function(d,i){return '<tr><td class="col-idx">'+(i+1)+'</td>'+
      '<td class="col-name"><span class="drv-name">'+d.name+'</span></td><td>'+d.phone+'</td><td>'+d.car+'</td><td>'+(d.students||0)+'</td>'+
      '<td><span class="actions"><button class="icon-btn icon-del" data-drv-del="'+d.id+'"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></span></td></tr>';}).join("");
  }
  render();
  document.getElementById("btn-add-drv").addEventListener("click",function(){list.hidden=true;form.hidden=false;window.scrollTo({top:0,behavior:"smooth"});});
  document.getElementById("drvf-back").addEventListener("click",function(){form.hidden=true;list.hidden=false;});
  document.getElementById("drvf-add").addEventListener("click",function(){
    var ins=document.querySelectorAll("#drv-form input[type=text]");
    var name=ins[0]?ins[0].value.trim():"", phone=ins[1]?ins[1].value.trim():"", car=ins[2]?ins[2].value.trim():"";
    if(name){var l=load();l.push({id:Date.now(),name:name,phone:phone||"-",car:car||"-",students:0});save(l);}
    render();form.hidden=true;list.hidden=false;
  });
  tbody.addEventListener("click",function(e){var d=e.target.closest("[data-drv-del]");
    if(d){save(load().filter(function(x){return String(x.id)!==d.getAttribute("data-drv-del");}));render();}});
})();