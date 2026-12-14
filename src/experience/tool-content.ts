type ToolId='image'|'qr'|'color'|'password'|'whatsapp'

export const cards:{id:ToolId;icon:string;name:string;desc:string;tag:string}[]=[
 {id:'whatsapp',icon:'◎',name:'WhatsApp Profile Updater',desc:'Preview the whole photo, link your account, and update your profile picture.',tag:'CREATOR'},
 {id:'image',icon:'◩',name:'Image Studio',desc:'Compress, convert or resize images right in your browser.',tag:'CREATOR'},
 {id:'qr',icon:'▦',name:'QR Code Studio',desc:'Make a QR code for a link, a note, an email address or Wi-Fi.',tag:'UTILITY'},
 {id:'color',icon:'◉',name:'Color Lab',desc:'Try color combinations, make gradients and save a palette you like.',tag:'DESIGN'},
 {id:'password',icon:'✳',name:'Password Studio',desc:'Generate passwords or passphrases on your device.',tag:'SECURITY'}]

