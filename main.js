// Do your work here...

// kode akan dieksekusi setelah seluruh element html dimuat menjadi DOM, tidak menunggu CSS, gambar, dan subframe selesai di loading.
document.addEventListener( 'DOMContentLoaded', function() {

    // ambil elemen dari tag form 'tambah buku baru'
    const submitForm = document.getElementById( 'bookForm' );
    
    // menambah event saat tombol submit dari form 'tambah buku baru' ditekan
    submitForm.addEventListener( 'submit', function( event ) {

        // untuk mendapatkan object event dan mencegah hilangnya data yg sudah dimasukkan sebelum tekan tombol submit
        event.preventDefault();

        // memanggil fungsi untuk menambah data buku baru / simpan data buku
        simpanDataBuku();
    }); // end of addEventListener submit
    

    // bila local storage terdeteksi ada pada browser
    if( cekLocalStorage() ){

        // ambil data dari storage
        ambilDataDariLocalStorage();
    } // end if

}); // end of addEventListener DOMContentLoaded


// atur tampilan teks dalam tombol submit
const checkboxComplete = document.getElementById( 'bookFormIsComplete' );
const TombolSubmit = document.getElementById( 'bookFormSubmit' );
checkboxComplete.addEventListener( "click", function() {

    // jika checkbox 'complete' keadaan kosong, maka
    if ( checkboxComplete.checked==false ) {

        // ubah teks tombol sumbit menjadi buku masuk ke rak belum selesai dibaca
        TombolSubmit.innerHTML = 'Masukkan Buku ke rak <span>Belum selesai dibaca</span>';
        
    } 
    // jika checkbox 'complete' keadaan isi, maka
    else {

        // ubah teks tombol sumbit menjadi buku masuk ke rak selesai dibaca
        TombolSubmit.innerHTML = 'Masukkan Buku ke rak <span>Selesai dibaca</span>';
    
    } // end if
});


// inisialisasi daftar semua data buku
const daftarSemuaBuku = [];

// inisialisasi daftar hasil pencarian data buku
let filteredBuku = [];

// inisialisasi mode pencarian data buku
let isSearchMode = false;

// inisialisasi custom event untuk render aplikasi pada browser
const RENDER_EVENT = 'render-bookshelf';


// --- Kode yang berkaitan dengan pembuatan dan penyimpanan data buku ---

// untuk membuat ID baru untuk data buku terbaru
function buatIdBuku(){
    // ID dibuat dengan basis tanggal dan waktu hari ini 
    return Number( new Date() );
}

// untuk membuat data buku dalam bentuk objek
function buatDataBuku( bukuId, bukuJudul, bukuPenulis, bukuTahunTerbit, statusBukuSudahDibaca ){
    return {
        id: bukuId,
        title: bukuJudul,
        author: bukuPenulis,
        year: bukuTahunTerbit,
        isComplete: statusBukuSudahDibaca
    };
}

// untuk menambahkan data buku terbaru atau menyimpan data terbaru dari suatu buku terpilih
function simpanDataBuku(){

    // ambil nilai yg ada pada masing-masing input box pada form 'tambah buku baru'
    const bukuJudul             = document.getElementById( 'bookFormTitle' ).value;
    const bukuPenulis           = document.getElementById( 'bookFormAuthor' ).value;
    const bukuTahunTerbit       = Number( document.getElementById( 'bookFormYear' ).value );
    const statusBukuSudahDibaca = document.getElementById( 'bookFormIsComplete' ).checked;
    
    // cek jika submit button memiliki nilai berupa nomor index buku terpilih
    const bukuTerpilihIdx = document.getElementById( 'bookFormSubmit' ).getAttribute( 'data-bookindex' );
    
    // jika nomor index buku terpilih pada tombol submit adalah null, maka simpan data buku baru
    if ( bukuTerpilihIdx===null ){

        // buat nomor id untuk data buku baru
        const bukuId = buatIdBuku();
    
        // nilai yg sudah diambil dari form 'tambah buku baru' dibuat menjadi objek
        const dataBuku = buatDataBuku( bukuId, bukuJudul, bukuPenulis, bukuTahunTerbit, statusBukuSudahDibaca );
    
        // menambah data buku baru ke array 'daftarSemuaBuku' yg berbentuk array
        daftarSemuaBuku.push( dataBuku );
        
    } 
    // selain itu, maka perbarui data buku terpilih (terkecuali nomor ID) dengan nilai-nilai yg sudah diambil dari 'bookForm' saat ini
    else {
        daftarSemuaBuku[ bukuTerpilihIdx ].title      = bukuJudul;
        daftarSemuaBuku[ bukuTerpilihIdx ].author     = bukuPenulis;
        daftarSemuaBuku[ bukuTerpilihIdx ].year       = bukuTahunTerbit;
        daftarSemuaBuku[ bukuTerpilihIdx ].isComplete = statusBukuSudahDibaca;
    } // end if

    // untuk render data yg sudah disimpan pada array 'daftarSemuaBuku'
    document.dispatchEvent( new Event( RENDER_EVENT ) );

    // simpan data kedalam local storage
    saveData();
}


// --- Kode yang berkaitan dengan tampilan daftar buku BELUM dibaca dan SUDAH dibaca pada halaman aplikasi ---

// setting custom event saat render aplikasi berupa pembagian data buku pada rak BELUM dibaca dan SUDAH dibaca
document.addEventListener( RENDER_EVENT, function() {

    // membuat wadah untuk tampilan daftar buku BELUM dibaca
    const daftarBukuBelumDibaca = document.getElementById( 'incompleteBookList' );
    daftarBukuBelumDibaca.innerHTML = ''; // reset isi dari element daftar buku untuk mencegah duplikasi
    
    // membuat wadah untuk tampilan daftar buku SUDAH dibaca
    const daftarBukuSudahDibaca = document.getElementById( 'completeBookList' );
    daftarBukuSudahDibaca.innerHTML = ''; // reset isi dari element daftar buku untuk mencegah duplikasi


    // set variable untuk membaca data buku untuk mencegah terjadinya perubahan pada data pada array 'daftarSemuaBuku' dan 'filteredBuku'
    // defaultnya, variable 'showDataBuku' diisi dengan data dari array 'daftarSemuaBuku'
    let showDataBuku = [ ...daftarSemuaBuku ];

    // jika mode pencarian aktif, maka variable 'showDataBuku' diisi dengan data dari array 'filteredBuku'
    if ( isSearchMode ){
        showDataBuku = [ ...filteredBuku ];
    } // end if

    // // check in console, if needed
    // console.log( "showDataBuku: ", showDataBuku );

    // akses tiap data buku untuk dipisahkan kedalam dua daftar buku berdasarkan nilai 'isComplete'
    for ( const satuBuku of showDataBuku ){

        // buat objek buku dalam bentuk elemen html
        const elemenBuku = buatElemenBuku( satuBuku );

        // jika nilai 'isComplete' dari objek buku adalah false, maka 
        if ( satuBuku.isComplete==false ){
            
            // masukkan elemen buku ke tampilan daftar buku BELUM dibaca
            daftarBukuBelumDibaca.append( elemenBuku );
        
        } 
        // jika nilai 'isComplete' dari objek buku adalah true, maka 
        else {

            // masukkan elemen buku ke tampilan daftar buku SUDAH dibaca
            daftarBukuSudahDibaca.append( elemenBuku );

        } // end if

    } // end loop

});

// untuk membuat objek buku menjadi dalam bentuk elemen html
function buatElemenBuku( objekBuku ){

    // set id buku dalam bentuk elemen div yang mengandung 'data-bookid' dan 'data-testid'
    const containerBuku = document.createElement( 'div' );
    containerBuku.setAttribute( 'data-bookid', objekBuku.id );
    containerBuku.setAttribute( 'data-testid', 'bookItem' );
    // containerBuku.setAttribute( 'class', 'book-item' );

    // set judul buku dalam bentuk elemen h3 yang mengandung 'data-testid'
    const elemenBukuJudul = document.createElement( 'h3' );
    elemenBukuJudul.setAttribute( 'data-testid', 'bookItemTitle' );
    elemenBukuJudul.innerText = objekBuku.title;
    
    // set penulis buku dalam bentuk elemen p yang mengandung 'data-testid'
    const elemenBukuPenulis = document.createElement( 'p' );
    elemenBukuPenulis.setAttribute( 'data-testid', 'bookItemAuthor' );
    elemenBukuPenulis.innerText = "Penulis: " + objekBuku.author;
    
    // set tahun terbit buku dalam bentuk elemen p yang mengandung 'data-testid'
    const elemenBukuTahunTerbit = document.createElement( 'p' );
    elemenBukuTahunTerbit.setAttribute( 'data-testid', 'bookItemYear' );
    elemenBukuTahunTerbit.innerText = "Tahun: " + objekBuku.year;
    

    // buat tombol buku untuk mengubah status dibacanya buku (tombol bernama complete)
    const tombolComplete = document.createElement( 'button' );
    tombolComplete.setAttribute( 'data-testid', 'bookItemIsCompleteButton' );

    // secara default, tombol 'complete' memiliki label "belum selesai dibaca"
    tombolComplete.innerText = "Belum Selesai Dibaca";
    // namun, bila status dibacanya buku adalah false, maka label yg muncul pada tombol 'complete' adalah "sudah selesai dibaca"
    if ( !objekBuku.isComplete ){
        tombolComplete.innerText = "Selesai Dibaca";
    } // end if

    // atur event handling untuk tombol complete
    tombolComplete.addEventListener( 'click', function() {
        ubahStatusDibacanyaBuku( objekBuku.id );
    });


    // buat tombol hapus buku
    const tombolHapusBuku = document.createElement( 'button' );
    tombolHapusBuku.setAttribute( 'data-testid', 'bookItemDeleteButton' );
    tombolHapusBuku.innerText = "Hapus Buku";

    // atur event handling untuk button complete
    tombolHapusBuku.addEventListener( 'click', function() {
        hapusDataBuku( objekBuku.id );
    });


    // buat tombol edit buku
    const tombolEditBuku = document.createElement( 'button' );
    tombolEditBuku.setAttribute( 'data-testid', 'bookItemEditButton' );
    tombolEditBuku.innerText = "Edit Buku";

    // atur event handling untuk button complete
    tombolEditBuku.addEventListener( 'click', function() {
        editDataBuku( objekBuku.id );
    });


    // set elemen div untuk kumpulan tombol
    const containerTombol = document.createElement( 'div' );
    containerTombol.setAttribute( 'class', 'buttons-container' );
    containerTombol.append( tombolComplete, tombolHapusBuku, tombolEditBuku );


    // set semua element ke elemen container buku
    containerBuku.append( elemenBukuJudul, elemenBukuPenulis, elemenBukuTahunTerbit, containerTombol );

    // set element div untuk satu item buku
    const containerItemBuku = document.createElement( 'div' );
    containerItemBuku.setAttribute( 'class', 'book-item' );
    containerItemBuku.append( containerBuku );
    
    // keluarkan elemen html
    return containerItemBuku;
}


// --- Kode yang berkaitan dengan tombol-tombol yang berguna untuk memodifikasi data buku ataupun menghapus data buku ---

// untuk mencari objek buku dari 'daftarSemuaBuku' berdasarkan nomor id-nya
function cariDataBuku( bukuId ){
    
    // akses tiap objek buku dari daftar buku
    for ( const satuBuku of daftarSemuaBuku ){
        
        // jika objek buku saat ini memiliki id yg sama dengan id yg dicari, maka keluarkan objek buku tersebut
        if ( Number( satuBuku.id ) === Number( bukuId ) ) return satuBuku;
    } // end loop

    // jika objek buku tidak ketemu, maka keluarkan nilai null
    return null;
}

// untuk mencari index objek buku dari 'daftarSemuaBuku' berdasarkan nomor id-nya
function cariNomorIndexDataBuku( bukuId ){
    
    // akses tiap objek buku dari daftar buku
    for ( const nomorIdx in daftarSemuaBuku ){
        
        // jika objek buku saat ini memiliki id yg sama dengan id yg dicari, maka keluarkan objek buku tersebut
        if ( Number( daftarSemuaBuku[ nomorIdx ].id ) === Number( bukuId ) ) return nomorIdx;
    } // end loop

    // jika objek buku tidak ketemu, maka keluarkan nilai null
    return null;
}

// untuk ubah status dibacanya buku terpilih setelah 'tombolComplete' ditekan
function ubahStatusDibacanyaBuku( bukuId ){

    // cari data buku dari daftar buku
    const targetBuku = cariDataBuku( bukuId );
    
    // jika objek buku yg dicari ternyata tidak ada, maka fungsi ini berhenti
    if ( targetBuku==null ) return;

    // selain itu, maka akses objek buku tersebut

    // jika nilai isComplete dari objek buku saat ini adalah false, maka nilainya harus diubah menjadi true
    if ( targetBuku.isComplete==false ){
        
        targetBuku.isComplete = true;
    
    }
    // selain itu, maka nilainya harus diubah menjadi false
    else {
    
        targetBuku.isComplete = false;
    
    } // end if

    // jalankan custom event render agar buku berpindah rak
    document.dispatchEvent( new Event( RENDER_EVENT ) );

    // simpan pembaruan data buku kedalam local storage
    saveData();
}

// untuk menghapus data buku terpilih setelah 'tombolHapusBuku' ditekan
function hapusDataBuku( bukuId ){
    
    // cari data buku dari daftar buku
    const targetIndexBuku = cariNomorIndexDataBuku( bukuId );

    // jika objek buku yg dicari ternyata tidak ada, maka fungsi ini berhenti
    if ( targetIndexBuku==null ) return;

    // hilangkan data buku dari array 'daftarSemuaBuku' berdasarkan nomor indexnya (menjadi parameter start index)
    daftarSemuaBuku.splice( targetIndexBuku, 1 );

    // jalankan custom event render
    document.dispatchEvent( new Event( RENDER_EVENT ) );

    // simpan kumpulan data buku terbaru kedalam local storage
    saveData();
}

// untuk mengambil dan menampilkan data buku (judul, penulis, tahun, status dibacanya buku) pada 'bookForm' setelah 'tombolEditBuku' ditekan
function editDataBuku( bukuId ){

    // cari data buku dari daftar buku
    const targetIndexBuku = cariNomorIndexDataBuku( bukuId );
    const targetBuku      = daftarSemuaBuku[ targetIndexBuku ];

    // jika objek buku yg dicari ternyata tidak ada, maka fungsi ini berhenti
    if ( targetBuku==null ) return;
    
    // ubah judul form
    document.getElementById( 'judulForm' ).innerHTML = "Edit Buku";

    // simpan data id pada submit button
    document.getElementById( 'bookFormSubmit' ).setAttribute( 'data-bookindex', targetIndexBuku );


    // tampilkan data buku terpilih pada form
    document.getElementById( 'bookFormTitle' ).value  = targetBuku.title;
    document.getElementById( 'bookFormAuthor' ).value = targetBuku.author;
    document.getElementById( 'bookFormYear' ).value   = targetBuku.year;
    
    // pengaturan khusus untuk checkbox 'bookFormIsComplete'
    const statusBuku = document.getElementById( 'bookFormIsComplete' );
    
    // jika status 'isComplete' dari data buku terpilih tidak sama dengan kondisi checkbox 'bookFormIsComplete' saat ini, maka klik checkbox tersebut
    if ( targetBuku.isComplete!==statusBuku.checked ){
        
        // aktifkan event klik pada kotak checkbox
        statusBuku.click();
        
    } // end if

    // untuk proses simpan data terbaru dari buku, akan dilakukan oleh fungsi simpanDataBuku() yg dimiliki oleh tombol 'bookFormSubmit'
}


// --- Kode yang berkaitan dengan melakukan pencarian data buku berdasarkan judulnya ---

// ambil elemen dari tag form 'searchBook'
const searchBook = document.getElementById( 'searchBook' );

// menambah event saat tombol submit dari form 'searchBook' ditekan
searchBook.addEventListener( 'submit', function( event ) {

    // untuk mendapatkan object event dan mencegah hilangnya data yg sudah dimasukkan sebelum tekan tombol submit
    event.preventDefault();
    
    // melakukan pencarian buku berdasarkan judulnya
    filteredBuku = mencariDataBuku();

    // jalankan custom event render untuk membagi hasil pencarian 
    document.dispatchEvent( new Event( RENDER_EVENT ) );
}); // end of addEventListener submit


// untuk mencari buku berdasarkan kosakata yg dimasukkan pada kotak pencarian
function mencariDataBuku(){

    // ambil kata kunci yg ditulis pada kotak 'searchBookTitle'
    const keywordBuku = document.getElementById( 'searchBookTitle' ).value;

    // jika kata kunci tidaklah kosong, maka lakukan pencarian
    if ( keywordBuku.length>0 ){

        // set mode pencarian dalam keadaan aktif
        isSearchMode = true;
        
        // mengakses semua data buku dan hanya mengembalikan data buku dengan judul sesuai kata kunci yg dicari
        return daftarSemuaBuku.filter( function( satuBuku ){

            // mengecek jika data buku saat ini memiliki judul yang mengandung kata kunci
            return satuBuku.title.includes( keywordBuku );
        });
    } 
    else
    {
        // set mode pencarian dalam keadaan tidak aktif
        isSearchMode = false;
    } // end if

    // return array kosong
    return []; 
}


// --- Kode yang berkaitan dengan penyimpanan data kedalam local storage ---


// inisialisasi custom event untuk penyimpanan data ke local storage 
const SAVED_EVENT = 'saved-bookshelf';

// inisialisasi custom key untuk simpan data ke local storage
const STORAGE_KEY = 'BOOKSHELF_APP';

// setting custom event untuk saving data ke storage
document.addEventListener( SAVED_EVENT, function(){

    // check
    console.log( localStorage.getItem( STORAGE_KEY ) );
    
});

// untuk mengecek keberadaan local storage pada browser yang sedang digunakan
function cekLocalStorage(){
    
    // jika storage tidak ditemukan di browser, maka
    if ( typeof Storage===undefined ){
        
        // kirim notifikasi
        alert( "Browser yang anda pakai tidak mendukung local storage" );
        
        // keluarkan hasil akhir berupa boolean false
        return false;
    } // end if
    
    // di luar kondisi if, maka keluarkan hasil akhir berupa boolean true
    return true;
}

// untuk menampilkan data dari local storage saat halaman aplikasi dibuka
function ambilDataDariLocalStorage(){

    // ambil kumpulan data buku dari local storage
    const rawDataBuku = localStorage.getItem( STORAGE_KEY );

    // konversi kumpulan data buku dari bentuk JSON menjadi objek
    let semuaObjekDataBuku = JSON.parse( rawDataBuku );

    // jika kumpulan data buku tidak kosong, maka masukkan setiap data buku ke array 'daftarSemuaBuku'
    if ( semuaObjekDataBuku!==null ){
        
        // iterasi tiap data buku
        for( const satuBuku of semuaObjekDataBuku ){
            daftarSemuaBuku.push( satuBuku );
        } // end loop
    } // end if

    // jika kumpulan data buku kosong, maka proses pemindahan objek data buku dalam array 'daftarSemuaBuku' tidak dilakukan

    // jalankan custom event render
    document.dispatchEvent( new Event( RENDER_EVENT ) );
}

// untuk menyimpan data dari objek buku yg tersimpan pada array 'daftarSemuaBuku'
function saveData(){
    
    // kode hanya akan dijalankan bila local storage terdeteksi ada
    if ( cekLocalStorage() ) {
        
        // konversi array 'daftarSemuaBuku' menjadi string untuk dapat disimpan ke local storage 
        const parsed = JSON.stringify( daftarSemuaBuku );

        // menyimpan data ke local storage, sesuaikan key-nya
        localStorage.setItem( STORAGE_KEY, parsed );

        // jalankan custom event saved
        document.dispatchEvent( new Event( SAVED_EVENT ) );
    } // end if
}
