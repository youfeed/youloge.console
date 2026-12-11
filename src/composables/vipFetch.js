/**
 * 发起VIP网络请求
 * 请求地址与 APIKEY 统一由 storeDeploy 提供
 */
export default async (pathname, body = {}) => {
    const stateDeploy = storeDeploy();
    const { VIPURL, APIKEY } = stateDeploy;
    const { access_token } = useStorage('profile');
    const url = new URL(VIPURL || '/');
    url.pathname = pathname;
    const headers = new Headers();
    headers.append('Organization', APIKEY);
    headers.append('Authorization', access_token);
    headers.append('Content-Type', 'application/json');
    return new Promise((resolve, reject) => {
        fetch(url.href, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(body)
        }).then(response => response.json()).then(payload => {
            // 标准信封：包含 error / result 时按约定拆包
            const isEnvelope = payload && (
                Object.prototype.hasOwnProperty.call(payload, 'error') ||
                Object.prototype.hasOwnProperty.call(payload, 'result')
            );
            if (isEnvelope) {
                if (payload.error) {
                    reject(payload.error);
                    return;
                }
                resolve(payload.result);
                return;
            }
            // 兼容接口直接返回业务对象
            resolve(payload);
        }).catch(err => reject(err));
    });
};
