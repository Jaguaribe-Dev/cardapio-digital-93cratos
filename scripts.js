const menu = document.getElementById("menu")
const cartBtn = document.getElementById("cart-btn")
const cartModal = document.getElementById("cart-modal")
const cartItensContainer = document.getElementById("cart-itens")
const cartTotal = document.getElementById("cart-total")
const cheackoutBtn = document.getElementById("checkout-btn")
const closeModalBtn = document.getElementById("close-modal-btn")
const cartCounter = document.getElementById("cart-count")
const addressInput = document.getElementById("address")
const addressWarn = document.getElementById("address-warn")

let cart = []

//open modal do carrinho
cartBtn.addEventListener("click", function() {
    cartModal.style.display = "flex"
})

//close modal ao click fora
cartModal.addEventListener("click", function(event){
    if(event.target === cartModal){
        cartModal.style.display = "none"
    }
})
closeModalBtn.addEventListener("click", function(){
    cartModal.style.display = "none"
})

menu.addEventListener("click", function(event){
    let parentButton = event.target.closest(".add-to-cart-btn")
    
    if(parentButton){
        const name = parentButton.getAttribute("data-name")
        const price = parseFloat(parentButton.getAttribute("data-price"))
        addToCart(name, price)
    }
})

//add no carrinho
function addToCart(name, price){
   const existingIten = cart.find(iten =>
    iten.name === name)
    if(existingIten){
        existingIten.quantity += 1   
    }else{

    cart.push({
        name,
        price,
        quantity: 1,
    })
}
    updateCartModal()
}
//atualizar o Carrinho
function updateCartModal(){
    cartItensContainer.innerHTML = ""
    let total = 0;
    cart.forEach(iten =>{
        const cartItenElement = document.createElement("div")
        cartItenElement.classList.add("flex", "justify-between", "mb-4", "flex-col")
        cartItenElement.innerHTML = `
        <div>
            <div class="flex items-center justify-between">
                <p class="font-medium">${iten.name}</p>
                <p>Qtd: ${iten.quantity}</p>
                <p class="font-medium">R$ ${iten.price.toFixed(2)}</p>
            </div>

            <div>
                <button class="text-red-500 remove-from-cart-btn" data-name="${iten.name}">
                  Remover
                </button>
            </div>
        </div>
        `
        total += iten.price * iten.quantity

        cartItensContainer.appendChild(cartItenElement)
    })
    cartTotal.textContent = total.toLocaleString("pt-BR",{
       style: "currency",
       currency: "BRL" 
    })
    cartCounter.innerHTML = cart.length
}

cartItensContainer.addEventListener("click", function(event){
    if(event.target.classList.contains("remove-from-cart-btn")){
        const name = event.target.getAttribute("data-name")

        removeItenCart(name)
    }
})

function removeItenCart(name){
    const index = cart.findIndex(iten => iten.name === name);

    if(index !== 1){
        const iten =cart[index]
        

        if(iten.quantity >1){
            iten.quantity -= 1
            updateCartModal()
            return
        }
        cart.splice(index, 1)
        updateCartModal()
    }
}

addressInput.addEventListener("input", function(event){
    let inputValue = event.target.value;

    if(inputValue !== ""){
        addressInput.classList.remove("border-red-500")
        addressWarn.classList.add("hidden")
    }
})

cheackoutBtn.addEventListener("click", function(){
    
    const {isOpen,isWeekendOpen} = checkRestauranteOpen();
   
    if(!isOpen && !isWeekendOpen){
     
     Toastify({
        text: "O restaurante está fechado no momento, por favor retorne no horário de funcionamento",
        duration: 3000,
        close: true,
        gravity: "top", // `top` or `bottom`
        position: "right", // `left`, `center` or `right`
        stopOnFocus: true, // Prevents dismissing of toast on hover
        style: {
          background: "#ef4444",
        },
    }).showToast();
        return;
    }

    if(!isOpen){
       
        Toastify({
            text: "O restaurante está fechado no momento, por favor retorne no horário de funcionamento",
            duration: 3000,
            close: true,
            gravity: "top", // `top` or `bottom`
            position: "right", // `left`, `center` or `right`
            stopOnFocus: true, // Prevents dismissing of toast on hover
            style: {
              background: "#ef4444",
            },
        }).showToast();
        return;
    }

    if(cart.length === 0) return;
    if(addressInput.value === ""){
        addressWarn.classList.remove("hidden")
        addressInput.classList.add("border-red-500")
        return
    }
    //enviar para watzap
const cartItens = cart.map((iten) =>{
        return(
             `\n-${iten.name}\n Quantidade: (${iten.quantity})\n Preço: R$${iten.price}` 
        )
    }).join("")
        
    const message = encodeURIComponent(
        `*Pedido Realizado*\n\n`+
        `*Itens do Pedido:*\n${cartItens}\n`+
        `*Total:* ${cartTotal.textContent}\n\n`+
        `*Endereço de Entrega:*\n${addressInput.value}`
    )
    const phone = "558896424754"

    window.open(`https://wa.me/${phone}?text=${message}`,"_blank")

    cart.length = 0;
    updateCartModal();
})




function checkRestauranteOpen() {
    const date = new Date();
    const hora = date.getHours();
    const dia = date.getDay(); // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado

    // Verifica se é sábado ou domingo
    const isWeekend = dia === 0 || dia === 6;
    const isWeekendOpen = isWeekend && (hora >= 17 && hora < 22);

    // Verifica se é segunda, terça, quinta ou sexta
    const isWeekday = dia === 1 || dia === 2 || dia === 4 || dia === 5;
    const isWeekdayOpen = isWeekday && ((hora >= 8 && hora < 13) || (hora >= 17 && hora < 22));

    return {
        isOpen: isWeekdayOpen || isWeekendOpen, // Aberto em dias úteis ou finais de semana
        isWeekendOpen: isWeekendOpen, // Aberto apenas no fim de semana
    };
}

const spanIten = document.getElementById("date-span");
const spanIten2 = document.getElementById("date-span2");
const { isOpen, isWeekendOpen } = checkRestauranteOpen();

// Atualiza o spanIten (horário geral)
if (isOpen) {
    spanIten.classList.add("bg-green-500");
    spanIten.classList.remove("bg-red-500");
} else {
    spanIten.classList.remove("bg-green-500");
    spanIten.classList.add("bg-red-500");
}

// Atualiza o spanIten2 (apenas no fim de semana)
if (isWeekendOpen) {
    spanIten2.classList.add("bg-green-500");
    spanIten2.classList.remove("bg-red-500");
} else {
    spanIten2.classList.remove("bg-green-500");
    spanIten2.classList.add("bg-red-500");
}