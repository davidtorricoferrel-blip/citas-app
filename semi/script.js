let citas = [];
let editandoIndex = null;

function mostrarCampoOtro(){
    if(estado.value === "Otro"){
        otroEstado.style.display = "inline-block";
    } else {
        otroEstado.style.display = "none";
        otroEstado.value = "";
    }
}

function obtenerDia(f){
    return ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"][new Date(f).getDay()];
}

function hayConflicto(fecha, inicio, fin, indexActual=null){
    return citas.some((c, i) => {
        if(i === indexActual) return false;
        if(c.fecha !== fecha) return false;
        return (inicio < c.horaFin && fin > c.horaInicio);
    });
}

function guardarCita(){
    let u = usuario.value;
    let c = celular.value.replace(/\s/g,'');
    let p = password.value;
    let f = fecha.value;
    let hi = horaInicio.value;
    let hf = horaFin.value;
    let m = monto.value;

    let est = estado.value;
    let otro = otroEstado.value;

    if(!u||!f||!hi||!hf||!c||!p||!est){
        alert("Completa todo");
        return;
    }

    if(est === "Otro" && !otro){
        alert("Especifica el estado");
        return;
    }

    let estadoFinal = (est === "Otro") ? otro : est;

    if(hi >= hf){
        alert("Hora incorrecta");
        return;
    }

    if(hayConflicto(f,hi,hf,editandoIndex)){
        alert("Horario ocupado");
        return;
    }

    let nueva={
        usuario:u,
        celular:c,
        password:p,
        fecha:f,
        dia:obtenerDia(f),
        horaInicio:hi,
        horaFin:hf,
        monto:m,
        estado: estadoFinal
    };

    if(editandoIndex!==null){
        citas[editandoIndex]=nueva;
        editandoIndex=null;
    } else {
        citas.push(nueva);
    }

    citas.sort((a,b)=> new Date(a.fecha+" "+a.horaInicio) - new Date(b.fecha+" "+b.horaInicio));

    limpiar();
    mostrar();
}

function mostrar(){
    let tbody=tabla.querySelector("tbody");
    tbody.innerHTML="";

    citas.forEach((c,i)=>{
        tbody.innerHTML+=`
        <tr>
        <td>${i+1}</td>
        <td>${c.usuario}</td>
        <td>${c.celular}</td>
        <td>${c.password}</td>
        <td>${c.fecha}</td>
        <td>${c.dia}</td>
        <td>${c.horaInicio} - ${c.horaFin}</td>
        <td>${c.monto}</td>
        <td>${c.estado}</td>
        <td>
        <button onclick="editar(${i})">Editar</button>
        <button onclick="eliminar(${i})">Eliminar</button>
        </td></tr>`;
    });

    total.textContent=citas.length;
}

function editar(i){
    let c=citas[i];
    usuario.value=c.usuario;
    celular.value=c.celular;
    password.value=c.password;
    fecha.value=c.fecha;
    horaInicio.value=c.horaInicio;
    horaFin.value=c.horaFin;
    monto.value=c.monto;

    if(["Pagado","En proceso","Alta paga","Problema"].includes(c.estado)){
        estado.value=c.estado;
        otroEstado.style.display="none";
    } else {
        estado.value="Otro";
        otroEstado.value=c.estado;
        otroEstado.style.display="inline-block";
    }

    editandoIndex=i;
}

function eliminar(i){
    citas.splice(i,1);
    mostrar();
}

function limpiar(){
    usuario.value="";
    celular.value="";
    password.value="";
    fecha.value="";
    horaInicio.value="";
    horaFin.value="";
    monto.value="";
    estado.value="";
    otroEstado.value="";
    otroEstado.style.display="none";
}

function exportarExcel(){
    let hoja=XLSX.utils.json_to_sheet(citas);
    let libro=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro,hoja,"Citas");
    XLSX.writeFile(libro,"citas.xlsx");
}