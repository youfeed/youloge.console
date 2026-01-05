/**
 * 发起VIP网络请求
 */
export default async (pathname,body)=>{
    const {VIPURL,APIKEY} = useConfig('youloge'),{access_token} = useStorage('profile');
    const url = new URL(VIPURL || '/');url.pathname = pathname;
    const headers = new Headers();
    headers.append('Organization',APIKEY);
    headers.append('Authorization',access_token);
    headers.append('Content-Type',`application/json`);
    return fetch(url.href,{
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body)
    })
  }
  