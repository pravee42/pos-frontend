export const numberToWords = (num: number): string => {
    const a = [
        '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
    ];
    const b = [
        '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
    ];

    const inWords = (n: number): string => {
        if (n < 20) return a[n];
        let digit = n % 10;
        return `${b[Math.floor(n / 10)]}${digit !== 0 ? ' ' + a[digit] : ''}`;
    }

    if (num === 0) return 'Zero';
    if (num > 9999999) return 'Number is too large';
    
    let result = '';
    const lakh = Math.floor(num / 100000);
    num %= 100000;
    const thousand = Math.floor(num / 1000);
    num %= 1000;
    const hundred = Math.floor(num / 100);
    num %= 100;

    if (lakh > 0) result += `${inWords(lakh)} Lakh `;
    if (thousand > 0) result += `${inWords(thousand)} Thousand `;
    if (hundred > 0) result += `${inWords(hundred)} Hundred `;
    if (num > 0) result += `${inWords(num)}`;

    return result.trim();
}
